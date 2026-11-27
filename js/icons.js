/* Ogechy icon set. 24px line icons with a soft accent fill (class "ac"),
   plus 48px category illustrations. Stroke follows currentColor. */
(function () {
  const I = {
    menu: '<path d="M4 7h16M4 12h10M4 17h16"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.1a4.3 4.3 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20z"/>',
    bag: '<path class="ac" d="M6.2 11h11.6l-.7 9H6.9z"/><path d="M5 8h14l-1 12.5H6L5 8z"/><path d="M9 8V6.6a3 3 0 0 1 6 0V8"/>',
    user: '<circle class="ac" cx="12" cy="8.5" r="3.5"/><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5"/>',
    home: '<path class="ac" d="M9 20v-5.5h6V20"/><path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M9 20v-5.5h6V20"/>',
    shop: '<path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12.2V20h13v-7.8"/><path class="ac" d="M10 20v-4.5h4V20z"/><path d="M10 20v-4.5h4V20"/>',
    arrowUR: '<path d="M7 17 17 7M9 7h8v8"/>',
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    chevR: '<path d="m9 6 6 6-6 6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/><path d="M10.5 11v5M13.5 11v5"/>',
    star: '<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>',
    whatsapp: '<path d="M4.4 19.6 5.5 16a7.8 7.8 0 1 1 2.9 2.7z"/><path fill="currentColor" stroke="none" d="M9.2 8.2c.3-.4.6-.4.9-.3l.8 1.8c.1.2 0 .4-.1.6l-.5.6c.6 1.1 1.5 2 2.7 2.6l.6-.6c.2-.2.4-.2.6-.1l1.7.8c.2.1.2.5 0 .9-.6 1-2.2 1.3-3.8.4a8 8 0 0 1-3.5-3.6c-.6-1.4-.4-2.6.6-3.1z"/>',
    chat: '<path class="ac" d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V16a2 2 0 0 1-2-2z"/><path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V16a2 2 0 0 1-2-2z"/><path d="M8.8 10h.01M12 10h.01M15.2 10h.01" stroke-width="2.2"/>',
    truck: '<path class="ac" d="M14 10h4l3 3v3h-7z"/><path d="M3 6.5h11V16H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    shield: '<path class="ac" d="M12 3.5 19 6v5.5c0 4.3-3 7.4-7 9-4-1.6-7-4.7-7-9V6z"/><path d="M12 3.5 19 6v5.5c0 4.3-3 7.4-7 9-4-1.6-7-4.7-7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    returns: '<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    sparkle: '<path class="ac" d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7z"/><path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7z"/><path d="M19 15.5c.2 1.4.8 2 2 2.2-1.2.2-1.8.8-2 2.2-.2-1.4-.8-2-2-2.2 1.2-.2 1.8-.8 2-2.2z"/>',
    phone: '<path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7l1.3-2 4 1.5v3A2 2 0 0 1 18 19.5 14.5 14.5 0 0 1 4.5 6 2 2 0 0 1 6.5 4z"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7.5 7.5 5.5 7.5-5.5"/>',
    mailStar: '<path d="M20.5 11V8a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 8v8A2.5 2.5 0 0 0 6 18.5h7"/><path d="m4.5 7.5 7.5 5.5 7.5-5.5"/><path class="ac" d="m18 13.5 1.1 2.2 2.4.3-1.8 1.6.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.6 2.4-.3z"/><path d="m18 13.5 1.1 2.2 2.4.3-1.8 1.6.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.6 2.4-.3z"/>',
    pin: '<path class="ac" d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    filter: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    tag: '<path class="ac" d="M3.5 12.2V4.5h7.7l9.3 9.3-7.7 7.7z"/><path d="M3.5 12.2V4.5h7.7l9.3 9.3-7.7 7.7z"/><circle cx="8" cy="9" r="1.4"/>',
    gift: '<rect class="ac" x="4" y="9" width="16" height="11" rx="1.5"/><rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zm0 0c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.8 7.2h.01" stroke-width="2.4"/>',
    facebook: '<path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.5l.5-3.5h-3V9a.5.5 0 0 1 .5-.5z"/>',
    xsocial: '<path d="M5 4.5h3.6L19 19.5h-3.6zM18.6 4.5l-5.4 6.2M5.4 19.5l5.4-6.2"/>',
    tiktok: '<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.4 2.6 2 4.2 4.5 4.5"/>',
    card: '<rect class="ac" x="3" y="6" width="18" height="13" rx="2.5"/><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>',
    bank: '<path class="ac" d="M3.5 9.5 12 4.5l8.5 5z"/><path d="M3.5 9.5 12 4.5l8.5 5H3.5zM5.5 10v7M9.8 10v7M14.2 10v7M18.5 10v7M3.5 19.5h17"/>',
    box: '<path class="ac" d="M4 7.5 12 11l8-3.5L12 4z"/><path d="M4 7.5 12 4l8 3.5v9L12 20l-8-3.5z"/><path d="M4 7.5 12 11l8-3.5M12 11v9"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 14.5v2"/>',
    barcode: '<path d="M4 6v12M7 6v12M9.5 6v12M13 6v12M15.5 6v12M17.5 6v12M20 6v12"/>',
    headset: '<path d="M5 13v-1a7 7 0 0 1 14 0v1"/><rect class="ac" x="4" y="13" width="3.5" height="5" rx="1.2"/><rect x="4" y="13" width="3.5" height="5" rx="1.2"/><rect class="ac" x="16.5" y="13" width="3.5" height="5" rx="1.2"/><rect x="16.5" y="13" width="3.5" height="5" rx="1.2"/><path d="M18 18c0 1.5-1.5 2.5-4 2.5"/>',
    crown: '<path class="ac" d="M4 17.5 3 8l5 4 4-6 4 6 5-4-1 9.5z"/><path d="M4 17.5 3 8l5 4 4-6 4 6 5-4-1 9.5z"/><path d="M5 20.5h14"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    logout: '<path d="M14 4.5H7A2.5 2.5 0 0 0 4.5 7v10A2.5 2.5 0 0 0 7 19.5h7"/><path d="M11 12h9.5M17 8.5l3.5 3.5-3.5 3.5"/>',
    send: '<path d="M4 12 20 4l-4 16-4-6.5z"/><path d="m12 13.5 8-9.5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>',
    bolt: '<path class="ac" d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/><path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
    medal: '<circle class="ac" cx="12" cy="14.5" r="5.5"/><circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 10 6 3.5h4L12 9M15.5 10 18 3.5h-4"/><path d="m12 12 .9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z"/>',
  };

  /* 48px category illustrations */
  const C = {
    catHeel: '<circle class="blob" cx="30" cy="20" r="11"/><path d="M6 31.5c4.5-.8 8.5-9.5 15.5-10.5 6.5-.9 10.5 6 17.5 8.2 2.6.8 3.6 2.4 3.6 4.1v1.2H26.5c-5 0-8.5-1.3-11.5 1.8"/><path d="M6 31.5 7.8 33l1.4 9.5h2.6l1.4-7.5"/><path d="M21 22.5c1.2 1.8 1.6 3.8 1.2 5.8"/>',
    catDerby: '<circle class="blob" cx="18" cy="21" r="10"/><path d="M4.5 33v-5c0-2.2 1.6-3.4 4.2-3.4h7.6l6.2-5.6c3.2.2 5.4 2.4 7.4 4.6 3 2.8 8 3.6 11.8 5.2 1.8.7 2.3 2 2.3 3.4V33z"/><path d="M4.5 33h39M4.5 37h39"/><path d="M19.5 22.5l3 3M22.8 20.2l3 3M26 18.8l2.4 2.6"/>',
    catSneaker: '<circle class="blob" cx="33" cy="20" r="10"/><path d="M5 33.5V22.5l7-1.2 4 4 7-2.2 4.5-6.6h4.2c2 5.4 6.2 7.4 10.3 8.4 2 .5 3 2 3 4v4.6z"/><path d="M5 33.5h40M5 38h40"/><path d="M18.5 24.5l2 3M22.5 22.6l2 3M26 20.4l2 3"/><path d="M33 29.5c2.5-1 5-1 7.5.2"/>',
    catKids: '<circle class="blob" cx="16" cy="20" r="10"/><path d="M7 32V23l6-1 3.4 3.4 6-1.8 3.8-5.6h3.6c1.7 4.6 5.3 6.3 8.8 7.2 1.7.4 2.4 1.7 2.4 3.4V32z"/><rect x="7" y="32" width="34" height="5" rx="2.5"/><path d="M12 42.5h.01M19 43.5h.01M26 42.5h.01M33 43.5h.01M40 42.5h.01" stroke-width="2.6"/>',
    catBaby: '<circle class="blob" cx="24" cy="19" r="10"/><path d="M8 34.5c0-7.5 3.4-13.5 9.5-13.5h6.5c3 0 5 3 8.2 4.2 4.2 1.6 8.8 3 8.8 7.4v1.9z"/><path d="M8 34.5h33c0 2-1.6 3.5-3.6 3.5H11.6C9.6 38 8 36.5 8 34.5z"/><path d="M14.5 25.5h13"/><circle cx="31" cy="30" r="2.6"/><path d="M29 27.6h.01M33 27.6h.01" stroke-width="2.2"/>',
    catBag: '<circle class="blob" cx="31" cy="27" r="11"/><path d="M10 18h28l-2.2 22.5H12.2z"/><path d="M18 18v-3a6 6 0 0 1 12 0v3"/><path d="M10.6 25.5h26.8"/><rect x="21.2" y="23" width="5.6" height="5" rx="1.4"/>',

    catSolar: '<circle class="blob" cx="33" cy="14" r="9"/><circle cx="33" cy="14" r="4"/><path d="M33 5.5v2.2M41.5 14h-2.2M39 8l-1.5 1.5M27 8l1.5 1.5M39 20l-1.5-1.5"/><path d="M8 24h23l4 12H5z"/><path d="M6.5 30h27M15.7 24l-.7 12M23.3 24l1.5 12"/><path d="M20 36v6M14 42h12"/>',
    catSofa: '<circle class="blob" cx="15" cy="16" r="9"/><path d="M10 26v-6a3 3 0 0 1 3-3h22a3 3 0 0 1 3 3v6"/><path d="M6 27a3 3 0 0 1 6 0v3h24v-3a3 3 0 0 1 6 0v8H6z"/><path d="M9 35v4M39 35v4M24 17v13"/>',
    catPot: '<circle class="blob" cx="32" cy="15" r="9"/><path d="M10 24h28v10a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z"/><path d="M10 27H6M38 27h4"/><path d="M9 24c2-4 8-6 15-6s13 2 15 6"/><path d="M22 18v-2h4v2"/><path d="M18 12c-1.5-2 1.5-3 0-5M24 11c-1.5-2 1.5-3 0-5M30 12c-1.5-2 1.5-3 0-5"/>',
    catPhone: '<circle class="blob" cx="16" cy="18" r="10"/><rect x="5" y="12" width="23" height="16" rx="2.2"/><path d="M2.5 31.5h28l-1.6 3H4.1z"/><rect x="32" y="15" width="12" height="22" rx="2.8"/><path d="M36.5 33.5h3"/>',
    catDress: '<circle class="blob" cx="30" cy="16" r="9"/><path d="M19 5v7M29 5v7"/><path d="M18.5 12h11l-1 8h-9z"/><path d="M19.5 20 12 40c8 2.6 16 2.6 24 0l-7.5-20"/><path d="M22 26l-3 12M26 26l3 12"/>',
    catShirt: '<circle class="blob" cx="34" cy="30" r="9"/><path d="M17 7 8 12l3 9 4-2v21h18V19l4 2 3-9-9-5"/><path d="M17 7c2 3 4.5 5 7 7 2.5-2 5-4 7-7"/><path d="M24 14v26"/><path d="M24 19h.01M24 25h.01M24 31h.01" stroke-width="2.4"/>',
    catRomper: '<circle class="blob" cx="15" cy="15" r="9"/><path d="M17 8h14l3 6 5 3-3 6-4-2v10a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6V21l-4 2-3-6 5-3z"/><path d="M20 8c0 3 2 4.5 4 4.5s4-1.5 4-4.5"/><path d="M21 34h.01M24 34h.01M27 34h.01" stroke-width="2.4"/>',
    catPerfume: '<circle class="blob" cx="17" cy="31" r="10"/><rect x="12" y="20" width="22" height="20" rx="5"/><path d="M19 20v-4h8v4"/><rect x="18" y="9" width="10" height="7" rx="1.5"/><path d="M17 29h12"/><path d="M33 11h.01M36.5 8.5h.01M36.5 13.5h.01M40 11h.01" stroke-width="2.2"/>',
    catJar: '<circle class="blob" cx="34" cy="14" r="9"/><rect x="7" y="19" width="20" height="5" rx="1.5"/><path d="M8 24h18v14a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z"/><path d="M12 31h10"/><path d="M31 22h9v17a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2z"/><path d="M33 22v-4h5v4"/><path d="M33.5 18v-3.5a2 2 0 0 1 4 0V18"/>',
    catWig: '<circle class="blob" cx="24" cy="18" r="11"/><path d="M13 34c-1-4-2-8-2-13a13 13 0 0 1 26 0c0 5-1 9-2 13"/><path d="M18 22c0 5 2.7 9 6 9s6-4 6-9"/><path d="M15 20c4-1 9-4 11-8 2 4 5 6 7 7"/><path d="M21 31v4M27 31v4"/><path d="M14 43c2-4 6-6 10-6s8 2 10 6"/>',
    catPill: '<circle class="blob" cx="16" cy="16" r="10"/><g transform="rotate(-40 21 22)"><rect x="7" y="16" width="28" height="12" rx="6"/><path d="M21 16v12"/></g><path d="M31 41c0-7 4-11 11-12 0 7-4 11-11 12z"/><path d="M31 41c2-4 5-7 8.5-9"/>',
    catRing: '<circle class="blob" cx="33" cy="33" r="9"/><circle cx="24" cy="31" r="10"/><path d="M18 14l3-5h6l3 5-6 6z"/><path d="M18 14h12M22 14l2 6 2-6"/><path d="M38 8c.3 1.8 1 2.5 2.8 2.8-1.8.3-2.5 1-2.8 2.8-.3-1.8-1-2.5-2.8-2.8 1.8-.3 2.5-1 2.8-2.8z"/>',
    catBear: '<circle class="blob" cx="33" cy="33" r="9"/><circle cx="17" cy="11" r="3.2"/><circle cx="31" cy="11" r="3.2"/><circle cx="24" cy="18" r="8"/><ellipse cx="24" cy="34.5" rx="9" ry="7.5"/><path d="M21.5 17h.01M26.5 17h.01" stroke-width="2.4"/><path d="M22.4 21c1 .8 2.2.8 3.2 0"/><path d="M15.5 31l-4.5 3M32.5 31l4.5 3"/>',
    catBox: '<circle class="blob" cx="16" cy="32" r="10"/><path d="M8 18l16-7 16 7v16l-16 7-16-7z"/><path d="M8 18l16 7 16-7M24 25v16M16 14.5l16 7"/><path d="M39 2c.4 2.6 1.4 3.6 4 4-2.6.4-3.6 1.4-4 4-.4-2.6-1.4-3.6-4-4 2.6-.4 3.6-1.4 4-4z"/>',
  };

  window.icon = function (name, cls = "", size) {
    if (C[name]) {
      return `<svg class="ico ico-cat ${cls}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${C[name]}</svg>`;
    }
    const s = size ? ` width="${size}" height="${size}"` : "";
    return `<svg class="ico ${cls}"${s} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${I[name] || ""}</svg>`;
  };

  /* Flags */
  window.FLAGS = {
    NGN: '<svg class="flag" viewBox="0 0 18 12" aria-hidden="true"><rect width="6" height="12" fill="#0E8A4F"/><rect x="6" width="6" height="12" fill="#fff"/><rect x="12" width="6" height="12" fill="#0E8A4F"/></svg>',
    GBP: '<svg class="flag" viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#1F3A8A"/><path d="M0 0l60 40M60 0 0 40" stroke="#fff" stroke-width="8"/><path d="M0 0l60 40M60 0 0 40" stroke="#C8243A" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="12"/><path d="M30 0v40M0 20h60" stroke="#C8243A" stroke-width="7"/></svg>',
  };

  /* Brand mark: a CE monogram. The C is an open ember ring, the E sits inside it,
     and a four point jewel crowns the C where it opens. */
  window.MARK = '<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="mkg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#B83A26"/><stop offset=".55" stop-color="#E35A35"/><stop offset="1" stop-color="#F6A36A"/></linearGradient></defs><path d="M31.5 10.4A15 15 0 1 0 31.5 29.6" fill="none" stroke="url(#mkg)" stroke-width="3.4" stroke-linecap="round"/><path d="M15 13.5v13M15 13.5h10.5M15 20h7.5M15 26.5h10.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M31.5 5.2l1.35 3.85 3.85 1.35-3.85 1.35-1.35 3.85-1.35-3.85-3.85-1.35 3.85-1.35z" fill="#F6A36A"/></svg>';
  window.WORDMARK = '<span class="wm"><b>Chicrest</b><em>Empire</em></span>';
})();
