    // =========================================================================
    // 0. Trusted Types helper (Strict CSP compatibility)
    // =========================================================================
    const htmlPolicy = window.trustedTypes
      ? window.trustedTypes.createPolicy("licham-ui", { createHTML: (s) => s })
      : null;
    function setHtml(el, html) {
      el.innerHTML = htmlPolicy ? htmlPolicy.createHTML(html) : html;
    }

    // =========================================================================
    // 1. Thuật toán Lịch Âm Việt Nam (Jean Meeus / Hồ Ngọc Đức)
    // =========================================================================
    const PI = Math.PI;
    function INT(d) { return Math.floor(d); }

    function jdFromDate(dd, mm, yy) {
      const a = INT((14 - mm) / 12);
      const y = yy + 4800 - a;
      const m = mm + 12 * a - 3;
      let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
      if (jd < 2299161) {
        jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
      }
      return jd;
    }

    function jdToDate(jd) {
      let a, b, c;
      if (jd > 2299160) {
        a = jd + 32044;
        b = INT((4 * a + 3) / 146097);
        c = a - INT((b * 146097) / 4);
      } else {
        b = 0;
        c = jd + 32082;
      }
      const d = INT((4 * c + 3) / 1461);
      const e = c - INT((1461 * d) / 4);
      const m = INT((5 * e + 2) / 153);
      const day = e - INT((153 * m + 2) / 5) + 1;
      const month = m + 3 - 12 * INT(m / 10);
      const year = b * 100 + d - 4800 + INT(m / 10);
      return [day, month, year];
    }

    function getNewMoonDay(k, timeZone) {
      const T = k / 1236.85;
      const T2 = T * T;
      const T3 = T2 * T;
      const dr = PI / 180;
      let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
      Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
      const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
      const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
      const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
      let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
      C1 -= 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
      C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
      C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
      C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
      C1 -= 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
      C1 += 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
      const deltat = T < -11
        ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
        : -0.000278 + 0.000265 * T + 0.000262 * T2;
      const JdNew = Jd1 + C1 - deltat;
      return INT(JdNew + 0.5 + timeZone / 24);
    }

    function getSunLongitude(jdn, timeZone) {
      const T = (jdn - 2451545.5 - timeZone / 24) / 36525;
      const T2 = T * T;
      const dr = PI / 180;
      const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
      const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
      let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
      DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
      let L = (L0 + DL) * dr;
      L -= PI * 2 * INT(L / (PI * 2));
      return INT((L / PI) * 6);
    }

    function getLunarMonth11(yy, timeZone) {
      const off = jdFromDate(31, 12, yy) - 2415021;
      const k = INT(off / 29.530588853);
      let nm = getNewMoonDay(k, timeZone);
      if (getSunLongitude(nm, timeZone) >= 9) nm = getNewMoonDay(k - 1, timeZone);
      return nm;
    }

    function getLeapMonthOffset(a11, timeZone) {
      const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
      let last = 0, i = 1;
      let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
      do {
        last = arc;
        i++;
        arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
      } while (arc !== last && i < 14);
      return i - 1;
    }

    function convertSolar2Lunar(dd, mm, yy, timeZone = 7) {
      const dayNumber = jdFromDate(dd, mm, yy);
      const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
      let monthStart = getNewMoonDay(k + 1, timeZone);
      if (monthStart > dayNumber) monthStart = getNewMoonDay(k, timeZone);
      let a11 = getLunarMonth11(yy, timeZone);
      let b11 = a11;
      let lunarYear;
      if (a11 >= monthStart) {
        lunarYear = yy;
        a11 = getLunarMonth11(yy - 1, timeZone);
      } else {
        lunarYear = yy + 1;
        b11 = getLunarMonth11(yy + 1, timeZone);
      }
      const lunarDay = dayNumber - monthStart + 1;
      const diff = INT((monthStart - a11) / 29);
      let lunarLeap = 0;
      let lunarMonth = diff + 11;
      if (b11 - a11 > 365) {
        const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
        if (diff >= leapMonthDiff) {
          lunarMonth = diff + 10;
          if (diff === leapMonthDiff) lunarLeap = 1;
        }
      }
      if (lunarMonth > 12) lunarMonth -= 12;
      if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
      return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: lunarLeap === 1 };
    }

    function convertLunar2Solar(lunarDay, lunarMonth, lunarYear, lunarLeap, timeZone = 7) {
      let a11, b11;
      if (lunarMonth < 11) {
        a11 = getLunarMonth11(lunarYear - 1, timeZone);
        b11 = getLunarMonth11(lunarYear, timeZone);
      } else {
        a11 = getLunarMonth11(lunarYear, timeZone);
        b11 = getLunarMonth11(lunarYear + 1, timeZone);
      }
      const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
      let off = lunarMonth - 11;
      if (off < 0) off += 12;
      if (b11 - a11 > 365) {
        const leapOff = getLeapMonthOffset(a11, timeZone);
        let leapMonth = leapOff - 2;
        if (leapMonth < 0) leapMonth += 12;
        if (lunarLeap && lunarMonth !== leapMonth) return null;
        if (lunarLeap || off >= leapOff) off += 1;
      }
      const monthStart = getNewMoonDay(k + off, timeZone);
      return jdToDate(monthStart + lunarDay - 1);
    }

    const CAN_VI = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
    const CHI_VI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
    const CAN_EN = ["Wood", "Wood", "Fire", "Fire", "Earth", "Earth", "Metal", "Metal", "Water", "Water"];
    const CHI_EN = ["Rat", "Buffalo", "Tiger", "Cat", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];

    function yearCanChi(lunarYear, lang = "vi") {
      if (lang === "en") {
        return CAN_EN[(lunarYear + 6) % 10] + " " + CHI_EN[(lunarYear + 8) % 12];
      }
      return CAN_VI[(lunarYear + 6) % 10] + " " + CHI_VI[(lunarYear + 8) % 12];
    }

    // =========================================================================
    // 2. Dữ liệu ngày lễ & cấu hình
    // =========================================================================
    const TZ_MAP = { VN: 7, CN: 8, TW: 8, HK: 8, SG: 8, KR: 9 };

    const LUNAR_HOLIDAYS = {
      VN: [
        { m: 1, d: 1, vi: "Tết Nguyên Đán (Mùng 1 Tết)", en: "Vietnamese Lunar New Year (Tet)" },
        { m: 1, d: 2, vi: "Mùng 2 Tết Nguyên Đán", en: "Tet Holiday (Day 2)" },
        { m: 1, d: 3, vi: "Mùng 3 Tết Nguyên Đán", en: "Tet Holiday (Day 3)" },
        { m: 1, d: 10, vi: "Ngày Vía Thần Tài", en: "God of Wealth Day" },
        { m: 1, d: 15, vi: "Tết Nguyên Tiêu (Rằm tháng Giêng)", en: "Lantern Festival (Full Moon)" },
        { m: 3, d: 3, vi: "Tết Hàn Thực", en: "Cold Food Festival (Han Thuc)" },
        { m: 3, d: 10, vi: "Giỗ Tổ Hùng Vương", en: "Hung Kings' Commemoration Day" },
        { m: 4, d: 15, vi: "Lễ Phật Đản", en: "Vesak / Buddha's Birthday" },
        { m: 5, d: 5, vi: "Tết Đoan Ngọ", en: "Duanwu / Mid-Year Festival" },
        { m: 7, d: 15, vi: "Lễ Vu Lan (Rằm tháng Bảy)", en: "Vu Lan / Ghost Festival" },
        { m: 8, d: 15, vi: "Tết Trung Thu", en: "Mid-Autumn Festival" },
        { m: 12, d: 23, vi: "Ông Công Ông Táo", en: "Kitchen Gods Day" },
      ],
      CN: [
        { m: 1, d: 1, vi: "Tết Âm Lịch", en: "Chinese New Year" },
        { m: 1, d: 15, vi: "Tết Nguyên Tiêu", en: "Lantern Festival" },
        { m: 5, d: 5, vi: "Tết Đoan Ngọ", en: "Dragon Boat Festival" },
        { m: 7, d: 7, vi: "Lễ Thất Tịch", en: "Qixi Festival" },
        { m: 7, d: 15, vi: "Lễ Trung Nguyên", en: "Ghost Festival" },
        { m: 8, d: 15, vi: "Tết Trung Thu", en: "Mid-Autumn Festival" },
        { m: 9, d: 9, vi: "Tết Trùng Cửu", en: "Double Ninth Festival" },
      ],
    };

    const SOLAR_HOLIDAYS = {
      VN: [
        { m: 1, d: 1, vi: "Tết Dương Lịch", en: "New Year's Day" },
        { m: 4, d: 30, vi: "Ngày Giải phóng miền Nam", en: "Reunification Day" },
        { m: 5, d: 1, vi: "Ngày Quốc tế Lao động", en: "International Workers' Day" },
        { m: 9, d: 2, vi: "Ngày Quốc khánh Việt Nam", en: "Vietnam National Day" },
      ],
    };

    // =========================================================================
    // 3. Hệ thống bản dịch đa ngôn ngữ (i18n)
    // =========================================================================
    const I18N = {
      vi: {
        langSwitchBtn: "🌐 English",
        uiTitle: "🌙 Lịch Âm Việt Nam Studio",
        uiSubtitle: "Tạo & tùy chỉnh file lịch âm (.ics) chuẩn GMT+7 cho Google Calendar, Apple Calendar, Outlook — không cần cài app.",
        kofiLinkBtn: "☕ Mời cà phê",
        downloadIcsTopBtn: "⬇ Tải file .ics",
        step1: "<strong>Tùy chỉnh</strong> ngày lễ, Mùng 1 / Rằm &amp; ngày giỗ / sinh nhật riêng",
        step2: "<strong>Tải file .ics</strong> trực tiếp hoặc sao chép link đăng ký tự động",
        step3: "<strong>Nhập vào Lịch</strong> trên Google Calendar, iPhone / Mac hoặc Outlook",
        col1Title: "1. Tùy chỉnh lịch âm",
        resetBtn: "Mặc định",
        lblCalName: "Tên lịch hiển thị",
        defaultCalName: "Lịch Âm Việt Nam (Tùy chỉnh)",
        lblCountry: "Truyền thống / Múi giờ",
        countries: {
          VN: "VN — Việt Nam (GMT+7)",
          CN: "CN — Trung Quốc (GMT+8)",
          TW: "TW — Đài Loan (GMT+8)",
          HK: "HK — Hồng Kông (GMT+8)",
          KR: "KR — Hàn Quốc (GMT+9)",
          SG: "SG — Singapore (GMT+8)",
        },
        lblLang: "Ngôn ngữ sự kiện",
        lblContent: "Mức độ hiển thị",
        contents: {
          observances: "Ngày lễ + Mùng 1 & Rằm",
          festivals: "Chỉ các ngày lễ lớn",
          daily: "Đầy đủ tất cả các ngày",
        },
        lblHolidayType: "Loại ngày lễ",
        holidayTypes: {
          "lunar,solar": "Cả Âm lịch & Dương lịch",
          "lunar": "Chỉ lễ Âm lịch",
          "solar": "Chỉ lễ Dương lịch",
          "none": "Không kèm ngày lễ",
        },
        lblStartYear: "Từ năm",
        lblEndYear: "Đến năm",
        lblLunarDays: "Ngày âm lịch định kỳ hằng tháng",
        chips: {
          "1": "Mùng 1",
          "14": "Ngày 14",
          "15": "Rằm (15)",
          "23": "23 (Táo Quân)",
          "30": "30 / Cuối tháng",
        },
        lblCustomEvents: "Thêm ngày riêng (Giỗ, Sinh nhật âm lịch...)",
        customTitlePlaceholder: "VD: Giỗ ông nội / Sinh nhật Mẹ",
        customCalTypes: {
          lunar: "Theo Âm lịch",
          solar: "Theo Dương lịch",
        },
        customDayPlaceholder: "Ngày",
        customMonthPlaceholder: "Tháng",
        addCustomBtn: "+ Thêm vào lịch của tôi",
        noCustomEvents: "Chưa có ngày riêng nào. Bạn có thể thêm ngày giỗ, sinh nhật âm lịch ở trên.",
        col2Title: "2. Tải về hoặc Đăng ký lịch",
        tabIcs: "File .ics tùy chỉnh",
        tabUrl: "Link tự động (URL)",
        tabCli: "JSON & Python CLI",
        downloadIcsBtn: "⬇ Tải file .ics ngay",
        copyIcsBtn: "📋 Sao chép mã .ics",
        noteIcs: "<strong>Cách dùng file .ics:</strong> Mở Google Calendar → <em>Cài đặt → Nhập &amp; xuất (Import &amp; export)</em> → chọn file vừa tải. Trên iPhone/Mac, chỉ cần mở trực tiếp file <code>.ics</code> để thêm vào Apple Calendar.",
        lblFeedVi: "Feed Tiếng Việt — Đầy đủ hằng ngày",
        lblFeedEn: "Feed Tiếng Anh (English) — Đầy đủ hằng ngày",
        lblFeedViMinimal: "Feed Tiếng Việt — Tối giản (Ngày lễ, Tết, Mùng 1 & Rằm)",
        lblFeedEnMinimal: "Feed Tiếng Anh (English) — Tối giản (Ngày lễ, Tết, Mùng 1 & Rằm)",
        noteUrl: "<strong>Mẹo đăng ký qua URL:</strong> Nếu bạn chỉ cần lịch âm tự cuốn chiếu sang năm mới mà không cần ngày giỗ cá nhân, hãy dùng <strong>Google Calendar → Lịch khác (+) → Từ URL</strong> và dán 1 trong các link trên (bản Đầy đủ hoặc Tối giản).",
        copyJsonBtn: "📋 Copy calendar.config.json",
        copyCliBtn: "📋 Copy lệnh Python",
        col3Title: "3. Tra cứu & Xem trước",
        lblLookupDate: "Tra cứu nhanh Dương lịch → Âm lịch",
        lblEventsPreview: "Danh sách sự kiện trong lịch của bạn",
        noEventsFilter: "Không có sự kiện nào khớp bộ lọc hiện tại.",
        icsEventsCount: "sự kiện",
        previewItemsCount: "mục",
        copied: "✓ Đã sao chép",
        truncated: "\n\n... (còn nữa — nhấn 'Tải file .ics' để lấy toàn bộ)",
        themeDarkTitle: "Chuyển sang chế độ Tối",
        themeLightTitle: "Chuyển sang chế độ Sáng",
        backToTop: "↑ Đầu trang",
        footerDev: 'Phát triển bởi <a href="https://cmduyeen.tech/" target="_blank" rel="noopener noreferrer">Dyn (cmduyeen)</a> · Mã nguồn mở MIT tại <a href="https://github.com/cmduyen/lich-am-viet-nam" target="_blank" rel="noopener noreferrer">lich-am-viet-nam</a> · <a href="https://ko-fi.com/cmduyeen" target="_blank" rel="noopener noreferrer">☕ Ủng hộ (Ko-fi)</a>',
        footerAlgo: 'Thuật toán thiên văn Jean Meeus / Hồ Ngọc Đức (GMT+7 / UTC+7) · Xử lý 100% trên trình duyệt',
        todayCalculating: "Đang tính ngày âm lịch...",
        todayLunarPrefix: "Hôm nay Âm lịch: ",
        yearPrefix: " — Năm ",
        todaySolarPrefix: "Dương lịch: ",
        lookupResultPrefix: "→ Âm lịch: Ngày ",
        monthPrefix: " tháng ",
        yearPrefixLookup: " năm ",
        leapText: " (Nhuận)",
        tagLunar: "Lễ Âm",
        tagSolar: "Lễ Dương",
        tagCustom: "Cá nhân",
        tagMoon: "Mùng 1/Rằm",
        tagDaily: "Hằng ngày",
        newMoonSummary: "Mùng 1 Âm lịch",
        fullMoonSummary: "Rằm Âm lịch",
        lunarDaySummary: "Âm lịch ",
        cliComment1: "# 1. Lưu cấu hình thành calendar.config.json\n",
        cliComment2: "\n\n# 2. Chạy lệnh tạo lịch bằng Python CLI\n",
      },
      en: {
        langSwitchBtn: "🌐 Tiếng Việt",
        uiTitle: "🌙 Vietnamese Lunar Calendar Studio",
        uiSubtitle: "Create & customize Vietnamese Lunar Calendar (.ics) in GMT+7 for Google Calendar, Apple Calendar, Outlook — no app required.",
        kofiLinkBtn: "☕ Buy me a coffee",
        downloadIcsTopBtn: "⬇ Download .ics",
        step1: "<strong>Customize</strong> observances, 1st &amp; 15th, and personal memorial dates",
        step2: "<strong>Download .ics</strong> directly or copy auto-updating subscription URLs",
        step3: "<strong>Import to Calendar</strong> on Google Calendar, iPhone / Mac, or Outlook",
        col1Title: "1. Customize Calendar",
        resetBtn: "Reset",
        lblCalName: "Calendar Name",
        defaultCalName: "Vietnamese Lunar Calendar (Custom)",
        lblCountry: "Tradition / Timezone",
        countries: {
          VN: "VN — Vietnam (GMT+7)",
          CN: "CN — China (GMT+8)",
          TW: "TW — Taiwan (GMT+8)",
          HK: "HK — Hong Kong (GMT+8)",
          KR: "KR — South Korea (GMT+9)",
          SG: "SG — Singapore (GMT+8)",
        },
        lblLang: "Event Language",
        lblContent: "Display Level",
        contents: {
          observances: "Festivals + New Moon & Full Moon (1st & 15th)",
          festivals: "Major Festivals Only",
          daily: "Full Daily Lunar Dates",
        },
        lblHolidayType: "Holiday Types",
        holidayTypes: {
          "lunar,solar": "Both Lunar & Solar Holidays",
          "lunar": "Lunar Holidays Only",
          "solar": "Solar Holidays Only",
          "none": "No Holidays",
        },
        lblStartYear: "From Year",
        lblEndYear: "To Year",
        lblLunarDays: "Recurring Monthly Lunar Days",
        chips: {
          "1": "1st (New Moon)",
          "14": "Day 14",
          "15": "Full Moon (15th)",
          "23": "23rd (Kitchen Gods)",
          "30": "30th / Month End",
        },
        lblCustomEvents: "Add Personal Events (Memorial, Lunar Birthday...)",
        customTitlePlaceholder: "e.g., Grandfather's Memorial / Mom's Birthday",
        customCalTypes: {
          lunar: "Lunar Date",
          solar: "Solar Date",
        },
        customDayPlaceholder: "Day",
        customMonthPlaceholder: "Month",
        addCustomBtn: "+ Add to My Calendar",
        noCustomEvents: "No personal dates yet. You can add lunar birthdays or memorial anniversaries above.",
        col2Title: "2. Download or Subscribe",
        tabIcs: "Custom .ics File",
        tabUrl: "Auto-sync URL",
        tabCli: "JSON & Python CLI",
        downloadIcsBtn: "⬇ Download .ics Now",
        copyIcsBtn: "📋 Copy .ics Content",
        noteIcs: "<strong>How to use .ics file:</strong> Open Google Calendar → <em>Settings → Import &amp; export</em> → select downloaded file. On iPhone/Mac, open the <code>.ics</code> file directly to add to Apple Calendar.",
        lblFeedVi: "Vietnamese Feed — Full Daily (Auto-updates yearly)",
        lblFeedEn: "English Feed — Full Daily (Auto-updates yearly)",
        lblFeedViMinimal: "Vietnamese Feed — Minimal (Holidays, Tet, 1st & 15th)",
        lblFeedEnMinimal: "English Feed — Minimal (Holidays, Tet, 1st & 15th)",
        noteUrl: "<strong>Subscribe via URL tip:</strong> If you only need a rolling calendar that updates every year without personal dates, go to <strong>Google Calendar → Other calendars (+) → From URL</strong> and paste any single link above (Full Daily or Minimal).",
        copyJsonBtn: "📋 Copy calendar.config.json",
        copyCliBtn: "📋 Copy Python Command",
        col3Title: "3. Lookup & Preview",
        lblLookupDate: "Quick Solar → Lunar Converter",
        lblEventsPreview: "Events in Your Calendar",
        noEventsFilter: "No events match the current filter.",
        icsEventsCount: "events",
        previewItemsCount: "items",
        copied: "✓ Copied",
        truncated: "\n\n... (truncated — click 'Download .ics' to get the full calendar)",
        themeDarkTitle: "Switch to Dark Mode",
        themeLightTitle: "Switch to Light Mode",
        backToTop: "↑ Back to top",
        footerDev: 'Developed by <a href="https://cmduyeen.tech/" target="_blank" rel="noopener noreferrer">Dyn (cmduyeen)</a> · MIT Open Source at <a href="https://github.com/cmduyen/lich-am-viet-nam" target="_blank" rel="noopener noreferrer">lich-am-viet-nam</a> · <a href="https://ko-fi.com/cmduyeen" target="_blank" rel="noopener noreferrer">☕ Buy me a coffee</a>',
        footerAlgo: 'Astronomical algorithms by Jean Meeus / Hồ Ngọc Đức (GMT+7 / UTC+7) · 100% browser-based',
        todayCalculating: "Calculating lunar date...",
        todayLunarPrefix: "Today Lunar: ",
        yearPrefix: " — Year of ",
        todaySolarPrefix: "Solar: ",
        lookupResultPrefix: "→ Lunar date: Day ",
        monthPrefix: ", Month ",
        yearPrefixLookup: ", Year ",
        leapText: " (Leap)",
        tagLunar: "Lunar",
        tagSolar: "Solar",
        tagCustom: "Custom",
        tagMoon: "New/Full Moon",
        tagDaily: "Daily",
        newMoonSummary: "New Moon (1st of lunar month)",
        fullMoonSummary: "Full Moon (15th of lunar month)",
        lunarDaySummary: "Lunar day ",
        cliComment1: "# 1. Save configuration as calendar.config.json\n",
        cliComment2: "\n\n# 2. Run Python CLI command to generate calendar\n",
      }
    };

    let uiLang = "vi";
    let customEvents = [];
    let lastIcsText = "";
    let lastEvents = [];

    const $ = (id) => document.getElementById(id);
    const pad2 = (n) => String(n).padStart(2, "0");
    const fmtIso = (y, m, d) => `${y}-${pad2(m)}-${pad2(d)}`;
    const fmtIcsDate = (y, m, d) => `${y}${pad2(m)}${pad2(d)}`;

    function icsEscape(str) {
      return String(str)
        .replace(/\\/g, "\\\\")
        .replace(/\n/g, "\\n")
        .replace(/;/g, "\\;")
        .replace(/,/g, "\\,");
    }

    function getSelectedLunarDays() {
      const boxes = document.querySelectorAll("#lunarDaysChips input[type=checkbox]:checked");
      return Array.from(boxes).map((b) => parseInt(b.value, 10));
    }

    function syncChipStyles() {
      document.querySelectorAll("#lunarDaysChips .chip-toggle").forEach((lbl) => {
        const cb = lbl.querySelector("input");
        lbl.classList.toggle("active", cb.checked);
      });
    }

    function generateCalendar() {
      syncChipStyles();
      const country = $("countrySelect").value;
      const lang = $("langSelect").value;
      const content = $("contentSelect").value;
      const holidayType = $("holidayTypeSelect").value;
      const tz = TZ_MAP[country] || 7;
      const calName = $("calName").value.trim() || (lang === "en" ? "Vietnamese Lunar Calendar" : "Lịch Âm Việt Nam");

      const now = new Date();
      let startY = parseInt($("startYear").value, 10) || now.getFullYear();
      let endY = parseInt($("endYear").value, 10) || startY + 1;
      if (endY < startY) endY = startY;
      if (endY - startY > 10) endY = startY + 10;

      const selectedLunarDays = getSelectedLunarDays();
      const includeLunarHolidays = holidayType.includes("lunar");
      const includeSolarHolidays = holidayType.includes("solar");
      const lunarRules = LUNAR_HOLIDAYS[country] || LUNAR_HOLIDAYS.VN;
      const solarRules = SOLAR_HOLIDAYS[country] || [];

      const events = [];
      const t = I18N[uiLang];

      for (let y = startY; y <= endY; y++) {
        for (let m = 1; m <= 12; m++) {
          const daysInMonth = new Date(y, m, 0).getDate();
          for (let d = 1; d <= daysInMonth; d++) {
            const lunar = convertSolar2Lunar(d, m, y, tz);
            const titles = [];
            let tag = "";
            let tagClass = "";

            if (includeLunarHolidays && !lunar.leap) {
              for (const h of lunarRules) {
                if (h.m === lunar.month && h.d === lunar.day) {
                  titles.push(lang === "vi" ? h.vi : h.en);
                  tag = t.tagLunar;
                  tagClass = "event-tag-lunar";
                }
              }
            }

            if (includeSolarHolidays) {
              for (const h of solarRules) {
                if (h.m === m && h.d === d) {
                  titles.push(lang === "vi" ? h.vi : h.en);
                  tag = tag || t.tagSolar;
                  tagClass = tagClass || "event-tag-solar";
                }
              }
            }

            for (const ce of customEvents) {
              if (ce.type === "lunar" && !lunar.leap && ce.month === lunar.month && ce.day === lunar.day) {
                titles.push("★ " + ce.title);
                tag = t.tagCustom;
                tagClass = "event-tag-custom";
              } else if (ce.type === "solar" && ce.month === m && ce.day === d) {
                titles.push("★ " + ce.title);
                tag = t.tagCustom;
                tagClass = "event-tag-custom";
              }
            }

            const lunarLabel = `${pad2(lunar.day)}/${pad2(lunar.month)}${lunar.leap ? (lang === "vi" ? " (Nhuận)" : " (Leap)") : ""} ${lang === "vi" ? "ÂL" : "Lunar"}`;
            const isSelectedDay = selectedLunarDays.includes(lunar.day);
            let moonNote = "";
            if (lunar.day === 1) {
              moonNote = "\n" + (lang === "vi"
                ? "Mùng 1 (Sóc nhật): Thắp hương gia tiên, ăn chay thanh tịnh, cầu bình an."
                : "New Moon (Lunar 1st): Traditional day for altar offerings, vegetarian meals, and peaceful blessings.");
            } else if (lunar.day === 15) {
              moonNote = "\n" + (lang === "vi"
                ? "Rằm (Vọng nhật): Thắp hương gia tiên, ăn chay thanh tịnh, tưởng nhớ tổ tiên."
                : "Full Moon (Lunar 15th): Traditional day for altar offerings, vegetarian meals, and honoring ancestors.");
            }

            if (titles.length > 0) {
              events.push({
                y, m, d,
                summary: `${titles.join(" · ")} (${lunarLabel})`,
                desc: `${lang === "vi" ? "Âm lịch" : "Lunar"}: ${lunar.day}/${lunar.month}/${lunar.year} (${yearCanChi(lunar.year, lang)})` + moonNote,
                tag,
                tagClass: tagClass || "event-tag-lunar",
              });
            } else if (content === "daily" || (content === "observances" && isSelectedDay)) {
              let prefix = "";
              if (lunar.day === 1) prefix = lang === "vi" ? t.newMoonSummary : "New Moon (1st of lunar month)";
              else if (lunar.day === 15) prefix = lang === "vi" ? t.fullMoonSummary : "Full Moon (15th of lunar month)";
              else prefix = lang === "vi" ? `Âm lịch ${lunar.day}/${lunar.month}` : `Lunar day ${lunar.day}, Month ${lunar.month}`;

              const isMoon = lunar.day === 1 || lunar.day === 15;
              events.push({
                y, m, d,
                summary: prefix + (isMoon ? ` (${lunar.day}/${lunar.month})` : ""),
                desc: `${lang === "vi" ? "Âm lịch" : "Lunar"}: ${lunar.day}/${lunar.month}/${lunar.year} (${yearCanChi(lunar.year, lang)})` + moonNote,
                tag: isMoon ? t.tagMoon : t.tagDaily,
                tagClass: isMoon ? "event-tag-moon" : "",
              });
            }
          }
        }
      }

      lastEvents = events;
      const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//cmduyeen//Lich Am Viet Nam Studio//" + (lang === "vi" ? "VI" : "EN"),
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        `X-WR-CALNAME:${icsEscape(calName)}`,
        `X-WR-TIMEZONE:Asia/Ho_Chi_Minh`,
      ];

      for (const ev of events) {
        const dtStart = fmtIcsDate(ev.y, ev.m, ev.d);
        const nextDate = new Date(ev.y, ev.m - 1, ev.d + 1);
        const dtEnd = fmtIcsDate(nextDate.getFullYear(), nextDate.getMonth() + 1, nextDate.getDate());
        const uid = `lunar-${dtStart}-${Math.abs(hashCode(ev.summary))}@cmduyen.github.io`;
        lines.push("BEGIN:VEVENT");
        lines.push(`UID:${uid}`);
        lines.push(`DTSTART;VALUE=DATE:${dtStart}`);
        lines.push(`DTEND;VALUE=DATE:${dtEnd}`);
        lines.push(`SUMMARY:${icsEscape(ev.summary)}`);
        lines.push(`DESCRIPTION:${icsEscape(ev.desc)}`);
        lines.push("TRANSP:TRANSPARENT");
        lines.push("END:VEVENT");
      }
      lines.push("END:VCALENDAR");

      lastIcsText = lines.join("\r\n") + "\r\n";

      $("icsSizeLabel").textContent = `${events.length} ${t.icsEventsCount}`;
      $("previewCountLabel").textContent = `${events.length} ${t.previewItemsCount}`;
      $("icsPreview").textContent = lastIcsText.slice(0, 6000) + (lastIcsText.length > 6000 ? t.truncated : "");

      // Update JSON & CLI pane
      const cfg = {
        country,
        language: lang,
        content,
        start_year: startY,
        end_year: endY,
        lunar_days: selectedLunarDays,
        holiday_types: holidayType === "none" ? [] : holidayType.split(","),
      };
      $("cliPreview").textContent =
        t.cliComment1 +
        JSON.stringify(cfg, null, 2) +
        t.cliComment2 +
        `git clone https://github.com/cmduyen/lich-am-viet-nam.git\n` +
        `cd lich-am-viet-nam\n` +
        `pip install -r requirements.txt\n` +
        `python main.py --config calendar.config.json`;

      renderEventsPreview(events);
    }

    function hashCode(s) {
      let h = 0;
      for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
      return h;
    }

    function renderEventsPreview(events) {
      const box = $("eventsPreview");
      const t = I18N[uiLang];
      if (!events.length) {
        setHtml(box, `<div class="event-row"><span>${t.noEventsFilter}</span></div>`);
        return;
      }
      const todayIso = fmtIso(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
      const upcoming = events.filter((e) => fmtIso(e.y, e.m, e.d) >= todayIso);
      const list = (upcoming.length ? upcoming : events).slice(0, 80);
      setHtml(box, list.map((ev) => `
        <div class="event-row">
          <div>
            <span class="event-date">${fmtIso(ev.y, ev.m, ev.d)}</span>
            <span style="margin-left:6px;">${escapeHtml(ev.summary)}</span>
          </div>
          ${ev.tag ? `<span class="event-tag ${ev.tagClass || ''}">${escapeHtml(ev.tag)}</span>` : ""}
        </div>
      `).join(""));
    }

    function escapeHtml(s) {
      return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    function updateTodayAndLookup() {
      const now = new Date();
      const tz = TZ_MAP[$("countrySelect").value] || 7;
      const lunarToday = convertSolar2Lunar(now.getDate(), now.getMonth() + 1, now.getFullYear(), tz);
      const t = I18N[uiLang];
      $("todayLunarText").textContent =
        `${t.todayLunarPrefix}${lunarToday.day}/${lunarToday.month}/${lunarToday.year}` +
        `${lunarToday.leap ? t.leapText : ""}${t.yearPrefix}${yearCanChi(lunarToday.year, uiLang)}`;
      $("todaySolarMeta").textContent =
        `${t.todaySolarPrefix}${pad2(now.getDate())}/${pad2(now.getMonth() + 1)}/${now.getFullYear()} · GMT+${tz}`;

      const val = $("lookupDate").value;
      if (val) {
        const [yy, mm, dd] = val.split("-").map(Number);
        const l = convertSolar2Lunar(dd, mm, yy, tz);
        $("lookupResult").textContent =
          `${t.lookupResultPrefix}${l.day}${t.monthPrefix}${l.month}` +
          `${l.leap ? t.leapText.toLowerCase() : ""}${t.yearPrefixLookup}${l.year} (${yearCanChi(l.year, uiLang)})`;
      }
    }

    function renderCustomEvents() {
      const list = $("customEventList");
      const t = I18N[uiLang];
      if (!customEvents.length) {
        setHtml(list, `<div style="font-size:0.76rem;color:var(--text-muted);">${t.noCustomEvents}</div>`);
        return;
      }
      setHtml(list, customEvents.map((ev, idx) => `
        <div class="custom-event-item">
          <div>
            <strong>${escapeHtml(ev.title)}</strong>
            <div class="custom-event-meta">${ev.day}/${ev.month} (${ev.type === "lunar" ? (uiLang === "vi" ? "Âm lịch" : "Lunar") : (uiLang === "vi" ? "Dương lịch" : "Solar")})</div>
          </div>
          <button class="btn btn-sm" type="button" data-del="${idx}">✕</button>
        </div>
      `).join(""));
      list.querySelectorAll("[data-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          customEvents.splice(parseInt(btn.dataset.del, 10), 1);
          renderCustomEvents();
          generateCalendar();
        });
      });
    }

    function downloadIcs() {
      const blob = new Blob([lastIcsText], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `lich-am-${$("countrySelect").value.toLowerCase()}-${$("startYear").value}-${$("endYear").value}.ics`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }

    function copyText(text, btn) {
      navigator.clipboard.writeText(text).then(() => {
        const old = btn.textContent;
        btn.textContent = I18N[uiLang].copied;
        setTimeout(() => { btn.textContent = old; }, 1400);
      });
    }

    function toggleTheme() {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("dyn-theme", next);
      } catch (_) {}
      updateThemeIcon(next);
    }

    function updateThemeIcon(theme) {
      const current = theme || document.documentElement.getAttribute("data-theme") || "light";
      const btn = $("themeSwitchBtn");
      const icon = $("themeIcon");
      const t = I18N[uiLang];
      if (!icon || !btn) return;
      if (current === "dark") {
        icon.textContent = "☀️";
        btn.title = t.themeLightTitle;
      } else {
        icon.textContent = "🌙";
        btn.title = t.themeDarkTitle;
      }
    }

    function applyUiLanguage(targetLang) {
      uiLang = targetLang === "en" ? "en" : "vi";
      try {
        localStorage.setItem("lunar_studio_lang", uiLang);
      } catch (e) {}
      const t = I18N[uiLang];

      // Header & actions
      $("langSwitchBtn").textContent = t.langSwitchBtn;
      $("uiTitle").textContent = t.uiTitle;
      $("uiSubtitle").textContent = t.uiSubtitle;
      $("kofiLinkBtn").textContent = t.kofiLinkBtn;
      $("downloadIcsTopBtn").textContent = t.downloadIcsTopBtn;

      // Steps
      setHtml($("step1Text"), t.step1);
      setHtml($("step2Text"), t.step2);
      setHtml($("step3Text"), t.step3);

      // Col 1
      $("col1Title").textContent = t.col1Title;
      $("resetBtn").textContent = t.resetBtn;
      $("lblCalName").textContent = t.lblCalName;
      if ($("calName").value === "Lịch Âm Việt Nam (Tùy chỉnh)" || $("calName").value === "Vietnamese Lunar Calendar (Custom)") {
        $("calName").value = t.defaultCalName;
      }
      $("lblCountry").textContent = t.lblCountry;
      Array.from($("countrySelect").options).forEach((opt) => {
        if (t.countries[opt.value]) opt.textContent = t.countries[opt.value];
      });

      $("lblLang").textContent = t.lblLang;
      $("langSelect").value = uiLang;

      $("lblContent").textContent = t.lblContent;
      Array.from($("contentSelect").options).forEach((opt) => {
        if (t.contents[opt.value]) opt.textContent = t.contents[opt.value];
      });

      $("lblHolidayType").textContent = t.lblHolidayType;
      Array.from($("holidayTypeSelect").options).forEach((opt) => {
        if (t.holidayTypes[opt.value]) opt.textContent = t.holidayTypes[opt.value];
      });

      $("lblStartYear").textContent = t.lblStartYear;
      $("lblEndYear").textContent = t.lblEndYear;
      $("lblLunarDays").textContent = t.lblLunarDays;

      // Chips
      document.querySelectorAll("#lunarDaysChips .chip-toggle").forEach((lbl) => {
        const cb = lbl.querySelector("input");
        const span = lbl.querySelector(".chip-label");
        if (span && t.chips[cb.value]) {
          span.textContent = t.chips[cb.value];
        }
      });

      $("lblCustomEvents").textContent = t.lblCustomEvents;
      $("customTitle").placeholder = t.customTitlePlaceholder;
      Array.from($("customCalType").options).forEach((opt) => {
        if (t.customCalTypes[opt.value]) opt.textContent = t.customCalTypes[opt.value];
      });
      $("customDay").title = t.customDayPlaceholder;
      $("customDay").placeholder = t.customDayPlaceholder;
      $("customMonth").title = t.customMonthPlaceholder;
      $("customMonth").placeholder = t.customMonthPlaceholder;
      $("addCustomBtn").textContent = t.addCustomBtn;

      // Col 2
      $("col2Title").textContent = t.col2Title;
      $("tabIcsBtn").textContent = t.tabIcs;
      $("tabUrlBtn").textContent = t.tabUrl;
      $("tabCliBtn").textContent = t.tabCli;
      $("downloadIcsBtn").textContent = t.downloadIcsBtn;
      $("copyIcsBtn").textContent = t.copyIcsBtn;
      setHtml($("noteIcs"), t.noteIcs);
      $("lblFeedVi").textContent = t.lblFeedVi;
      $("lblFeedEn").textContent = t.lblFeedEn;
      $("lblFeedViMinimal").textContent = t.lblFeedViMinimal;
      $("lblFeedEnMinimal").textContent = t.lblFeedEnMinimal;
      setHtml($("noteUrl"), t.noteUrl);
      $("copyJsonBtn").textContent = t.copyJsonBtn;
      $("copyCliBtn").textContent = t.copyCliBtn;

      // Col 3
      $("col3Title").textContent = t.col3Title;
      $("lblLookupDate").textContent = t.lblLookupDate;
      $("lblEventsPreview").textContent = t.lblEventsPreview;

      // Footer
      setHtml($("footerDev"), t.footerDev);
      setHtml($("footerAlgo"), t.footerAlgo);
      const bttBtn = $("back-to-top");
      if (bttBtn) {
        bttBtn.setAttribute("aria-label", t.backToTop);
        bttBtn.setAttribute("title", t.backToTop);
      }

      updateThemeIcon();
      renderCustomEvents();
      updateTodayAndLookup();
      generateCalendar();
    }

    // Tabs
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        $(btn.dataset.tab).classList.add("active");
      });
    });

    // Events
    $("addCustomBtn").addEventListener("click", () => {
      const title = $("customTitle").value.trim();
      const day = Math.min(31, Math.max(1, parseInt($("customDay").value, 10) || 1));
      const month = Math.min(12, Math.max(1, parseInt($("customMonth").value, 10) || 1));
      const type = $("customCalType").value;
      if (!title) return;
      customEvents.push({ title, day, month, type });
      $("customTitle").value = "";
      renderCustomEvents();
      generateCalendar();
    });

    ["calName", "countrySelect", "contentSelect", "holidayTypeSelect", "startYear", "endYear"].forEach((id) => {
      $(id).addEventListener("input", () => { updateTodayAndLookup(); generateCalendar(); });
      $(id).addEventListener("change", () => { updateTodayAndLookup(); generateCalendar(); });
    });

    $("langSelect").addEventListener("change", (e) => {
      if (e.target.value !== uiLang) {
        applyUiLanguage(e.target.value);
      } else {
        generateCalendar();
      }
    });

    document.querySelectorAll("#lunarDaysChips input").forEach((cb) => {
      cb.addEventListener("change", generateCalendar);
    });

    $("lookupDate").addEventListener("change", updateTodayAndLookup);
    $("downloadIcsBtn").addEventListener("click", downloadIcs);
    $("downloadIcsTopBtn").addEventListener("click", downloadIcs);
    $("copyIcsBtn").addEventListener("click", () => copyText(lastIcsText, $("copyIcsBtn")));
    $("copyJsonBtn").addEventListener("click", () => {
      const txt = $("cliPreview").textContent.split("# 2.")[0].replace(I18N[uiLang].cliComment1, "").trim();
      copyText(txt, $("copyJsonBtn"));
    });
    $("copyCliBtn").addEventListener("click", () => {
      const txt = $("cliPreview").textContent.split(I18N[uiLang].cliComment2)[1] || "";
      copyText(txt.trim(), $("copyCliBtn"));
    });
    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => copyText($(btn.dataset.copy).value, btn));
    });

    $("resetBtn").addEventListener("click", () => {
      const y = new Date().getFullYear();
      $("calName").value = I18N[uiLang].defaultCalName;
      $("countrySelect").value = "VN";
      $("langSelect").value = uiLang;
      $("contentSelect").value = "observances";
      $("holidayTypeSelect").value = "lunar,solar";
      $("startYear").value = y;
      $("endYear").value = y + 1;
      document.querySelectorAll("#lunarDaysChips input").forEach((cb) => {
        cb.checked = cb.value === "1" || cb.value === "15";
      });
      customEvents = [];
      renderCustomEvents();
      updateTodayAndLookup();
      generateCalendar();
    });

    // Language switch button
    $("langSwitchBtn").addEventListener("click", () => {
      applyUiLanguage(uiLang === "vi" ? "en" : "vi");
    });

    // Theme switch button
    $("themeSwitchBtn")?.addEventListener("click", toggleTheme);

    // Back to top scroll listener
    window.addEventListener("scroll", () => {
      const btn = $("back-to-top");
      if (btn) {
        btn.classList.toggle("visible", window.scrollY > 280);
      }
    }, { passive: true });

    $("back-to-top")?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Init
    (function init() {
      const now = new Date();
      $("startYear").value = now.getFullYear();
      $("endYear").value = now.getFullYear() + 1;
      $("lookupDate").value = fmtIso(now.getFullYear(), now.getMonth() + 1, now.getDate());

      let initialLang = "vi";
      try {
        const stored = localStorage.getItem("lunar_studio_lang");
        if (stored === "en" || stored === "vi") {
          initialLang = stored;
        } else if (navigator.language && !navigator.language.toLowerCase().startsWith("vi")) {
          initialLang = "en";
        }
      } catch (e) {}

      applyUiLanguage(initialLang);
      updateThemeIcon();
    })();
