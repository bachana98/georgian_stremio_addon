const { addonBuilder } = require("stremio-addon-sdk");

const manifest = {
  id: "org.ge.simpleiptv",
  version: "1.0.3", // ვერსია გავზარდე, რადგან დაემატა meta handler-ი
  name: "Georgia TV: Live Channels",
  description: "ქართული სატელევიზიო არხები პირდაპირ Stremio-ში: Formula TV, 1TV.",
  types: ["tv"],
  catalogs: [
    { type: "tv", id: "geo-tve", name: "ქართული Live TV" }
  ],
  resources: ["catalog", "stream", "meta"] // "meta" რესურსის დამატება
};

// არხების ცენტრალური სია, დუბლირების თავიდან ასაცილებლად
const channels = [
  {
    id: "formula",
    name: "Formula TV",
    poster: "https://i.imgur.com/fsqBn8G.png",
    stream: "https://tv.cdn.xsg.ge/c4635/TVFormula/index.m3u8"
  },
  {
    id: "1tv",
    name: "1TV",
    poster: "https://i.imgur.com/FSkYLPK.png",
    stream: "https://tv.cdn.xsg.ge/gpb-1tv/index.m3u8"
  }
];

const builder = new addonBuilder(manifest);

// ✅ Meta handler - დეტალური ინფორმაციის დამმუშავებელი
builder.defineMetaHandler(async ({ type, id }) => {
  console.log(`Received meta request for id=${id}, type=${type}`);

  if (type === 'tv') {
    const selectedChannel = channels.find(channel => channel.id === id);
    if (selectedChannel) {
      return Promise.resolve({
        meta: {
          id: selectedChannel.id,
          name: selectedChannel.name,
          type: "tv",
          poster: selectedChannel.poster,
          posterShape: "landscape"
        }
      });
    }
  }

  return Promise.resolve({ meta: {} });
});

// ✅ Catalog handler - კატალოგის დამმუშავებელი
builder.defineCatalogHandler(async ({ type, id }) => {
  console.log(`Received catalog request: type=${type}, id=${id}`);

  if (type === "tv" && id === "geo-tve") {
    const metas = channels.map(channel => ({
      id: channel.id,
      name: channel.name,
      type: "tv",
      poster: channel.poster,
      posterShape: "landscape"
    }));
    return Promise.resolve({ metas });
  }

  return Promise.resolve({ metas: [] });
});

// ✅ Stream handler - სტრიმის დამმუშავებელი
builder.defineStreamHandler(async ({ type, id }) => {
  console.log(`Received stream request for id=${id}, type=${type}`);

  if (type === "tv") {
    const selectedChannel = channels.find(channel => channel.id === id);
    if (selectedChannel) {
      return Promise.resolve({
        streams: [{ title: `${selectedChannel.name} Live`, url: selectedChannel.stream }]
      });
    }
  }

  return Promise.resolve({ streams: [] });
});

module.exports = builder.getInterface();
