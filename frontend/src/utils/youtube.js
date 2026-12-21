// Pull the 11-character video id out of any common YouTube link format.
// Mirrors extractYoutubeId in the backend (controllers/videoSection.js).
export const extractYoutubeId = (url) => {
  if (typeof url !== 'string') return null;
  const match = url.trim().match(
    /^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/
  );
  return match ? match[1] : null;
};

export const youtubeEmbedUrl = (id) =>
  `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
