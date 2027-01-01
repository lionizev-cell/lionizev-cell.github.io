/* Offline Thai bank e-slip reader. A valid QR is a lookup key only.
 * Match the existing verified purchase and report at the server before recovery.
 * Format: https://developer.scb.co.th/assets/documents/documentation/qr-payment/extracting-data-from-mini-qr.pdf
 * Local fallback jsQR.js 1.4.0, Apache-2.0, see jsQR-LICENSE.txt.
 * https://github.com/cozmo/jsQR/blob/8e6a036beafa7053dd44b1b76ac578d22b1b3311/dist/jsQR.js
 */
(function (root) {
  'use strict';
  const maxBytes = 12 * 1024 * 1024;
  const fail = code => Object.assign(new Error(code), {code});

  function checksum(s) {
    let crc = 0xffff;
    for (let i = 0; i < s.length; i++) {
      crc ^= s.charCodeAt(i) << 8;
      for (let bit = 0; bit < 8; bit++) {
        crc = ((crc << 1) ^ ((crc & 0x8000) ? 0x1021 : 0)) & 0xffff;
      }
    }
    return crc;
  }

  // Nested tag 00 must identify Verify Pay Slip, with a three-digit bank and
  // a nonempty transaction reference. Never convert either field to a number.
  function parse(raw) {
    if (typeof raw !== 'string' || raw.length > 64 || /[^!-~]/.test(raw)) return null;
    const fields = /^00(\d{2})00060000010103(\d{3})02(\d{2})([!-~]{1,25})5102TH9104([0-9a-fA-F]{1,4})$/.exec(raw);
    if (!fields) return null;
    const [,inner,bank,length,ref,check] = fields;
    if (+length !== ref.length || +inner !== 21 + ref.length || bank === '000') return null;
    // Some apps omit the leading zeroes in a four-hex-digit CRC.
    if (checksum(raw.slice(0,-check.length)) !== parseInt(check,16)) return null;
    return {raw,ref,bank};
  }

  async function validateFile(file) {
    if (!file || !Number.isFinite(file.size) || !file.size || typeof file.slice !== 'function') throw fail('INVALID_FILE');
    if (file.size > maxBytes) throw fail('FILE_SIZE');
    const head = file.slice(0,32);
    let bytes;
    if (head.arrayBuffer) bytes = await head.arrayBuffer();
    else bytes = await new Promise((ok,no) => {
      const reader = new FileReader();
      reader.onload = () => ok(reader.result);
      reader.onerror = () => no(fail('READ_ERROR'));
      reader.readAsArrayBuffer(head);
    });
    const tag = String.fromCharCode(...new Uint8Array(bytes));
    let type;
    if (tag.startsWith('\xff\xd8\xff')) type = 'jpeg';
    else if (tag.startsWith('\x89PNG\r\n\x1a\n')) type = 'png';
    else if (tag.startsWith('RIFF') && tag.slice(8,12) === 'WEBP') type = 'webp';
    else if (tag.slice(4,8) === 'ftyp' && /^(?:heic|heix|hevc|hevx|mif1|msf1|avif|avis)$/.test(tag.slice(8,12))) {
      type = tag.slice(8,11) === 'avi' ? 'avif' : 'heif';
    } else throw fail('INVALID_FILE');
    // Explicit bitmap MIME even if the attachment has a misleading extension.
    return file.slice(0,file.size,'image/' + type);
  }

  async function openImage(blob) {
    if (typeof root.createImageBitmap === 'function') {
      try { return await root.createImageBitmap(blob); } catch (_) { /* Safari fallback */ }
    }
    if (typeof root.Image !== 'function' || !root.URL?.createObjectURL) throw fail('UNSUPPORTED');
    const url = root.URL.createObjectURL(blob);
    try {
      const img = new root.Image();
      await new Promise((ok,no) => {
        img.onload = ok;
        img.onerror = () => no(fail('READ_ERROR'));
        img.src = url;
      });
      return img;
    } finally { root.URL.revokeObjectURL(url); }
  }

  function oneSlip(values) {
    const found = new Map();
    for (const value of values) {
      const slip = parse(value);
      if (slip) found.set(slip.bank + ':' + slip.ref,slip);
      if (found.size > 1) throw fail('MULTIPLE_QR');
    }
    return found.values().next().value;
  }

  function paint(canvas,image,x,y,w,h,limit) {
    const scale = Math.min(1,limit / Math.max(w,h));
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d',{willReadFrequently:true});
    if (!ctx) throw fail('UNSUPPORTED');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,x,y,w,h,0,0,canvas.width,canvas.height);
    return ctx;
  }

  function findJS(canvas,ctx) {
    const w = canvas.width, h = canvas.height;
    const pixels = ctx.getImageData(0,0,w,h).data;
    const values = [];
    // A slip screenshot can include a separate promotional or payment QR.
    // Mask a located symbol locally so a second one can be examined.
    for (let i = 0; i < 3; i++) {
      const code = root.jsQR(pixels,w,h,{inversionAttempts:'attemptBoth'});
      if (!code) break;
      values.push(code.data);
      const b = code.location;
      if (!b) break;
      const rect = [b.topLeftCorner,b.topRightCorner,b.bottomLeftCorner,b.bottomRightCorner];
      const xs = rect.map(p => p.x), ys = rect.map(p => p.y);
      const left = Math.max(0,Math.floor(Math.min(...xs))), right = Math.min(w,Math.ceil(Math.max(...xs)));
      const top = Math.max(0,Math.floor(Math.min(...ys))), bottom = Math.min(h,Math.ceil(Math.max(...ys)));
      for (let y = top; y < bottom; y++) pixels.fill(255,(y*w+left)*4,(y*w+right)*4);
    }
    return oneSlip(values);
  }

  async function read(file) {
    let image,canvas;
    try {
      const blob = await validateFile(file);
      if (!root.document?.createElement) throw fail('UNSUPPORTED');
      image = await openImage(blob);
      const w = image.naturalWidth || image.width, h = image.naturalHeight || image.height;
      if (!w || !h || w*h > 52000000 || w > 16000 || h > 16000) throw fail('FILE_SIZE');
      canvas = root.document.createElement('canvas');
      if (typeof root.BarcodeDetector === 'function') {
        let codes;
        try {
          const detector = new root.BarcodeDetector({formats:['qr_code']});
          paint(canvas,image,0,0,w,h,1920);
          codes = await detector.detect(canvas);
        } catch (_) { /* Unsupported detector or missing on-device model. */ }
        if (Array.isArray(codes)) {
          const hit = oneSlip(codes.map(item => item.rawValue));
          if (hit) return hit;
        }
      }
      if (typeof root.jsQR !== 'function') throw fail('UNSUPPORTED');
      // Bound peak canvas size. The two overlapping crops preserve small codes
      // at the top or bottom of tall screenshots without retaining both images.
      const panes = [[0,0,w,h,1280]];
      if (h > w) panes.push([0,h*.39,w,h*.61,1380],[0,0,w,h*.61,1380]);
      else panes.push([0,0,w*.61,h,1380],[w*.39,0,w*.61,h,1380]);
      for (const pane of panes) {
        await new Promise(resolve => setTimeout(resolve,0));
        const hit = findJS(canvas,paint(canvas,image,...pane));
        if (hit) return hit;
      }
      throw fail('NO_QR');
    } catch (err) {
      if (typeof err?.code === 'string' && /^(INVALID_FILE|FILE_SIZE|READ_ERROR|NO_QR|MULTIPLE_QR|UNSUPPORTED)$/.test(err.code)) throw err;
      throw fail('READ_ERROR');
    } finally {
      if (canvas) canvas.width = canvas.height = 0;
      if (image?.close) image.close();
    }
  }

  const api = Object.freeze({read,parse,maxBytes});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PLKSlipQR = api;
})(typeof globalThis !== 'undefined' ? globalThis : self);
