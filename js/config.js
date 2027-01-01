// Fill these in as the client confirms them. Leave "" for anything unknown.
const SITE = {
  // Digits only with country code. Same as the call number, confirmed 30 December 2026.
  whatsapp: "919958645664",

  // Session times, the same every day, Monday to Sunday. 24-hour clock, for example:
  // shifts: [["07:00", "11:00"], ["17:00", "21:00"]]
  // While this is empty the site says "Open all 7 days, morning and evening sessions" and shows no live status.
  shifts: [],

  // Google Maps > Share > Embed a map > copy only the src="..." address.
  mapEmbed: "https://www.google.com/maps?cid=18015813589932297658&hl=en&output=embed",

  // Studio videos from the client. Tall clips, MP4, under about 4 MB each, each with a poster picture. Example:
  // { src: "videos/reformer.mp4", poster: "videos/reformer.jpg", title: "On the reformer" }
  // The section "Inside the studio" shows up by itself once a clip is listed. A clip loads only when tapped.
  films: [],

  // The hero photo is better changed in index.html itself (preload, srcset and src), so it is not loaded twice.
  // Put real studio photos in /images, then write the path, for example "images/hero.jpg".
  photos: {
    hero: "",
    about: "",
    gallery1: "",
    gallery2: "",
    gallery3: "",
    gallery4: ""
  }
};
