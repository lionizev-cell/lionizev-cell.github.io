;(function () {
  'use strict';

  // Give the owner a task to try for the channel they actually use.
  // The position indices select existing readings, never change their grades.
  const channels = {
    counter: {
      label: 'หน้าร้านและรับออเดอร์', focus: [10, 4, 2],
      logo: 'ลองวางชื่อร้านเหนือเบอร์รับออเดอร์บนป้าย ลองอ่านจากหน้าประตูและย่อเป็นสติกเกอร์ติดถุง ถ้าอ่านยากให้ตัดคำขยายออกจากโลโก้ก่อน',
      call: 'ให้คนที่ไม่ได้ออกแบบป้ายลองโทรสั่งหนึ่งรายการ เช็กว่าพนักงานทวนสินค้า ราคา และเวลารับได้ครบหรือไม่',
      test: 'ทำป้ายขนาดเท่ากันสองใบ ให้คนที่เดินผ่านลองอ่านออกเสียงแล้วจดชื่อจากความจำ',
      use: 'ให้สะกดตรงกันบนป้าย แผนที่ และใบเสร็จ'
    },
    online: {
      label: 'ขายทางเพจและไลฟ์', focus: [14, 10, 4],
      logo: 'ลองย่อโลโก้เป็นรูปโปรไฟล์วงกลม ใช้สัญลักษณ์เดียวที่เห็นชัดบนมือถือ วางชื่อเต็มและเบอร์ติดต่อในข้อมูลเพจเพื่อให้ค้นหาและกดโทรได้',
      call: 'เปิดหน้าเพจจากมือถืออีกเครื่อง ลองกดโทรและส่งออเดอร์เดียวกันทางแชท ตรวจว่าทีมแยกรายการซ้ำได้',
      test: 'พูดชื่อเหมือนตอนจบไลฟ์ ให้คนฟังพิมพ์ค้นหาโดยไม่เห็นโลโก้ แล้วดูว่าพิมพ์ถูกและเจอเพจเดียวกับที่ตั้งใจหรือไม่',
      use: 'ใช้ชื่อเดียวกันบนเพจ หน้าร้านออนไลน์ และในคำแนะนำตัวตอนเริ่มไลฟ์'
    },
    booking: {
      label: 'งานบริการและรับนัด', focus: [4, 10, 0],
      logo: 'ลองวางชื่อและสัญลักษณ์บนใบนัดขนาดเล็ก เผื่อพื้นที่ให้วัน เวลา และเบอร์เลื่อนนัด อ่านได้ชัดทั้งแบบสีและขาวดำ',
      call: 'ลองโทรจองแล้วขอเลื่อนนัดหนึ่งครั้ง ฟังว่าปลายสายทวนวัน เวลา และชื่อสาขาตรงกันหรือไม่',
      test: 'ลองรับสายด้วยชื่อแต่ละแบบ แล้วให้คนฟังทวนชื่อกิจการและบอกว่าคิดว่าเป็นบริการประเภทใด',
      use: 'ใช้ชื่อเดียวกันตอนรับสาย บนใบนัด และในข้อความยืนยัน'
    },
    team: {
      label: 'ขายส่งและดูแลทีม', focus: [8, 4, 2],
      logo: 'ลองพิมพ์หัวใบเสนอราคาเป็นขาวดำ ตรวจว่าชื่อกิจการอ่านชัดและแยกจากชื่อผู้ติดต่อและเบอร์แผนกได้',
      call: 'ลองให้ฝ่ายขายรับสายแล้วส่งต่องานให้คนดูแลออเดอร์ ทวนเลขที่ใบเสนอราคาและผู้รับผิดชอบให้ตรงกัน',
      test: 'ลองวางชื่อทั้งสองแบบบนหัวใบเสนอราคา ให้คนอ่านแยกชื่อผู้ขายออกจากชื่อสินค้าแล้วลองสะกดกลับ',
      use: 'เทียบชื่อที่สื่อสารกับลูกค้าบนใบเสนอราคาและแค็ตตาล็อก พร้อมระบุชื่อนิติบุคคลให้ชัดเจนในเอกสารที่ต้องใช้'
    }
  };
  const channelField = () => ({
    key: 'channel', type: 'select', label: 'ลูกค้าติดต่อร้านทางไหนเป็นหลัก',
    options: Object.entries(channels).map(([id, channel]) => [id, channel.label])
  });
  const openingField = () => ({
    key: 'opening', type: 'date', optional: true, label: 'วันเปิดร้านหรือวันจดทะเบียน',
    hint: 'ถ้ายังไม่แน่ใจให้เว้นไว้ ใช้วันตามปฏิทินโดยไม่ใส่เวลา'
  });
  const shopField = (key, label) => ({
    key, type: 'text', label, max: 40,
    hint: 'ใช้ชื่อภาษาไทยตามที่อ่าน เว้นวรรคได้ หากมีตัวเลขหรือภาษาอังกฤษให้เขียนเป็นคำอ่านไทย'
  });
  function nameResult(h, value, field) {
    const result = h.name(value);
    if (!result) throw new Error('ตรวจ' + field + 'อีกครั้ง ใช้เฉพาะตัวอักษรไทยและช่องว่าง');
    return result;
  }
  function nameLine(result) {
    return result.position + ' ' + result.number + ' · ' + result.meaning;
  }

  // palangtuaylek.html dayName (notime), TAKSA_GROUP, KALAKINI and kalakiniIn.
  // Index by civil weekday, same as the original when no opening time is given.
  const days = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const groups = ['ศษสหฬฮ', 'อะาิีึืุูเแโใไำั็ฤฦ', 'กขฃคฅฆง', 'จฉชซฌญ', 'ดตถทธน', 'ยรลว', 'ฎฏฐฑฒณ'];
  function openingDay(iso) {
    const date = new Date(iso + 'T00:00:00Z');
    if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== iso) {
      throw new Error('ตรวจวันเปิดร้านอีกครั้ง เลือกวันที่มีในปฏิทิน');
    }
    return date.getUTCDay();
  }
  function nameOnDay(name, day) {
    const letters = [...new Set([...name].filter(ch => groups[day].includes(ch)))];
    // Dotted circle keeps isolated Thai vowel marks legible.
    return letters.length ? 'พบอักษรกาลกิณีตามทักษา ' +
      letters.map(ch => /[ัิีึืุู็]/.test(ch) ? '◌' + ch : ch).join(' · ') :
      'ไม่พบอักษรกาลกิณีตามทักษาของวันนี้';
  }
  const dayNote = 'อ่านตามวันเปิดกิจการแบบไม่ระบุเวลา หากเปิดก่อนพระอาทิตย์ขึ้นหรือช่วงพุธกลางคืน ให้ตรวจเวลาและจังหวัดในหน้าวิเคราะห์ชื่อร้านอีกครั้ง';

  window.plkGuide.business = {
    title: 'วิเคราะห์เจ้าของกิจการ',
    desc: 'ดูเบอร์รับลูกค้า ชื่อร้าน และวันเปิด พร้อมแนวทางวางโลโก้ตามช่องทางขาย',
    fields: [
      {key: 'phone', label: 'เบอร์ที่ใช้รับลูกค้า', type: 'phone', hint: 'ใช้เบอร์มือถือที่คุณมีสิทธิ์ตรวจ'},
      shopField('shop', 'ชื่อร้านหรือชื่อบริษัท'),
      channelField(), openingField()
    ],
    read(v, h) {
      const name = nameResult(h, v.shop, 'ชื่อร้าน');
      const channel = channels[v.channel];
      if (!channel) throw new Error('เลือกช่องทางหลักของกิจการ');
      const positions = h.phone(v.phone);
      const focus = channel.focus.map(i => positions[i]);
      const cards = [
        {
          title: 'เบอร์ร้านกับงาน' + channel.label,
          text: 'เลือกอ่าน 3 ตำแหน่งที่เกี่ยวกับงานนี้จากผลเบื้องต้นของเบอร์',
          items: focus.map(p => p.label + ' · ' + p.pair + ' ' + p.name + ' — ' + p.meaning)
        },
        {title: 'ชื่อกิจการตามเลขศาสตร์', text: nameLine(name)}
      ];
      if (v.opening) {
        const day = openingDay(v.opening);
        cards.push({
          title: 'ชื่อร้านกับวัน' + days[day],
          text: nameOnDay(v.shop, day),
          items: [dayNote, v.opening > h.today ?
            'ก่อนถึงวันเปิด ให้ซ้อมรับออเดอร์และตรวจเวลาทำการที่แจ้งลูกค้าไว้ทุกช่องทาง' :
            'หากร้านเปิดแล้ว ให้ดูว่าลูกค้าประจำหาเบอร์เดิมเจอหรือไม่ก่อนเปลี่ยนป้าย']
        });
      } else {
        cards.push({title: 'ยังไม่ได้ระบุวันเปิดร้าน', text: 'เลือกวันที่ทีมพร้อมและลูกค้าสะดวกก่อน แล้วค่อยกลับมาเทียบชื่อกับวันที่เล็งไว้ หรือดูฤกษ์เปิดร้านเพิ่มเติม'});
      }
      cards.push({title: 'ลองจัดวางโลโก้และเบอร์ติดต่อ', text: channel.logo});
      return {
        headline: 'เริ่มที่' + focus[0].label + 'ของเบอร์ร้าน',
        intro: 'สำหรับ' + channel.label + ' ลองดูคำอ่านของเบอร์ควบคู่กับวิธีที่ลูกค้าพบร้านและติดต่อคุณจริง',
        cards,
        steps: [channel.call, channel.use, 'ถ้าต้องการดูสีโลโก้ตามพื้นดวง ให้ใช้วันเกิดเจ้าของกิจการ ส่วนการวิเคราะห์ชื่อร้านโดยละเอียดใช้วันเปิดร้านหรือวันจดทะเบียน'],
        links: [
          ['ดูชื่อร้านตามวันและเวลาเปิด', 'sv-biz.html'],
          ['ดูสีโลโก้ตามพื้นดวง', 'palangtuaylek.html?m=logo'],
          ['ดูฤกษ์เปิดร้าน', 'sv-rk.html'],
          ['แพ็กเปิดร้าน 1,499 บาท · ชื่อร้าน ฤกษ์ โลโก้ และนามบัตร ไม่รวมเบอร์', 'palangtuaylek.html?m=spack']
        ]
      };
    }
  };

  window.plkGuide.brand = {
    title: 'เทียบชื่อแบรนด์สองชื่อ',
    desc: 'เทียบผลรวมอักษร ทักษาวันเปิดร้าน และความสะดวกในการบอกต่อ',
    fields: [
      shopField('first', 'ชื่อแบรนด์แบบที่ 1'),
      shopField('second', 'ชื่อแบรนด์แบบที่ 2'),
      channelField(), openingField(),
      {key: 'trial', type: 'select', label: 'เคยให้คนฟังแล้วลองสะกดกลับหรือยัง', options: [
        ['none', 'ยังไม่ได้ลอง'], ['first', 'สะกดถูกเฉพาะชื่อที่ 1'],
        ['second', 'สะกดถูกเฉพาะชื่อที่ 2'], ['both', 'สะกดถูกทั้งสองชื่อ'], ['neither', 'ยังสะกดไม่ถูกทั้งสองชื่อ']
      ]}
    ],
    read(v, h) {
      const a = nameResult(h, v.first, 'ชื่อแรก');
      const b = nameResult(h, v.second, 'ชื่อที่สอง');
      const names = [v.first, v.second].map(n => n.replace(/\s/g, ''));
      if (names[0] === names[1]) throw new Error('ระบุชื่อที่ต่างกันสองชื่อ การเพิ่มช่องว่างอย่างเดียวไม่เปลี่ยนผลรวม');
      const channel = channels[v.channel];
      if (!channel) throw new Error('เลือกช่องทางหลักของกิจการ');
      const cards = [a, b].map((result, i) => ({
        title: 'ชื่อที่ ' + (i + 1) + ' · ' + [...names[i]].length + ' ตัวอักษรรวมสระและวรรณยุกต์',
        text: nameLine(result)
      }));
      if (v.opening) {
        const day = openingDay(v.opening);
        cards.push({title: 'เทียบกับวัน' + days[day] + 'ที่เปิดกิจการ', text: dayNote,
          items: names.map((name, i) => 'ชื่อที่ ' + (i + 1) + ' · ' + nameOnDay(name, day))});
      }
      const trial = {
        none: 'ยังไม่มีผลทดสอบการสะกด ให้ลองบอกชื่อด้วยเสียงเพียงครั้งเดียวแล้วให้ผู้ฟังพิมพ์กลับ',
        first: 'ผู้ฟังสะกดชื่อที่ 1 ถูกเพียงชื่อเดียว ลองใช้ชื่อที่ 1 เป็นตัวตั้ง แล้วทดสอบชื่อที่ 2 อีกครั้งกับคนกลุ่มใหม่',
        second: 'ผู้ฟังสะกดชื่อที่ 2 ถูกเพียงชื่อเดียว ลองใช้ชื่อที่ 2 เป็นตัวตั้ง แล้วทดสอบชื่อที่ 1 อีกครั้งกับคนกลุ่มใหม่',
        both: 'ผู้ฟังสะกดได้ทั้งสองชื่อ ลองเว้นระยะแล้วถามว่ายังจำชื่อไหนได้และคิดว่าขายอะไร',
        neither: 'ผู้ฟังสะกดผิดทั้งสองชื่อ ลองถามว่าติดคำไหน ปรับคำที่สะกดยากแล้วทดสอบซ้ำก่อนสั่งพิมพ์'
      }[v.trial];
      if (!trial) throw new Error('เลือกผลทดลองสะกด หรือเลือกว่ายังไม่ได้ลอง');
      cards.push({title: 'การบอกต่อสำหรับ' + channel.label, text: trial});
      return {
        headline: a.number === b.number ? 'ทั้งสองชื่ออ่านด้วยเลขเดียวกัน' : 'ชื่อแรกอ่านเลข ' + a.number + ' ชื่อที่สองอ่านเลข ' + b.number,
        intro: 'ตัวเลขแสดงคำอ่านตามความเชื่อ แยกจากการทดสอบว่าลูกค้าจำและค้นหาชื่อได้จริงแค่ไหน',
        cards,
        steps: [channel.test, 'ลองค้นหาชื่อที่สะกดเหมือนหรือใกล้กันในช่องทางขายจริงก่อนเลือกใช้', channel.use],
        links: [['ตรวจชื่อกับวันเปิดร้านโดยละเอียด', 'sv-biz.html'], ['ดูแนวทางออกแบบโลโก้', 'palangtuaylek.html?m=logo']]
      };
    }
  };
})();
