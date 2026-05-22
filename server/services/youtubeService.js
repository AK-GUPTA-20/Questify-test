import axios from 'axios';

const FALLBACK_VIDEOS = {
  react: [
    { title: 'React in 100 Seconds', url: 'https://www.youtube.com/watch?v=Tn6-PIqc4UM', channel: 'Fireship', thumbnail: 'https://img.youtube.com/vi/Tn6-PIqc4UM/mqdefault.jpg', duration: '2:18' },
    { title: 'React Tutorial for Beginners', url: 'https://www.youtube.com/watch?v=SqcY0GlETPk', channel: 'Programming with Mosh', thumbnail: 'https://img.youtube.com/vi/SqcY0GlETPk/mqdefault.jpg', duration: '1:19:22' },
    { title: 'React Full Course 2024', url: 'https://www.youtube.com/watch?v=CgkZ7MvWUAA', channel: 'Bro Code', thumbnail: 'https://img.youtube.com/vi/CgkZ7MvWUAA/mqdefault.jpg', duration: '8:48:12' },
  ],
  javascript: [
    { title: 'JavaScript in 100 Seconds', url: 'https://www.youtube.com/watch?v=DHjqpvDnNGE', channel: 'Fireship', thumbnail: 'https://img.youtube.com/vi/DHjqpvDnNGE/mqdefault.jpg', duration: '2:13' },
    { title: 'JavaScript Full Course for Beginners', url: 'https://www.youtube.com/watch?v=lfmg-EJ8gm4', channel: 'Bro Code', thumbnail: 'https://img.youtube.com/vi/lfmg-EJ8gm4/mqdefault.jpg', duration: '8:20:48' },
    { title: 'JavaScript Crash Course', url: 'https://www.youtube.com/watch?v=hdI2bqOjy3c', channel: 'Traversy Media', thumbnail: 'https://img.youtube.com/vi/hdI2bqOjy3c/mqdefault.jpg', duration: '1:40:29' },
  ],
  python: [
    { title: 'Python in 100 Seconds', url: 'https://www.youtube.com/watch?v=x7X9w_GIm1s', channel: 'Fireship', thumbnail: 'https://img.youtube.com/vi/x7X9w_GIm1s/mqdefault.jpg', duration: '2:45' },
    { title: 'Python for Beginners - Full Course', url: 'https://www.youtube.com/watch?v=eWRfhZUzrAc', channel: 'freeCodeCamp.org', thumbnail: 'https://img.youtube.com/vi/eWRfhZUzrAc/mqdefault.jpg', duration: '4:26:51' },
    { title: 'Python Crash Course', url: 'https://www.youtube.com/watch?v=rfscVS0vtbw', channel: 'freeCodeCamp.org', thumbnail: 'https://img.youtube.com/vi/rfscVS0vtbw/mqdefault.jpg', duration: '4:26:51' },
  ],
  node: [
    { title: 'Node.js in 100 Seconds', url: 'https://www.youtube.com/watch?v=ENrzD9HAZK4', channel: 'Fireship', thumbnail: 'https://img.youtube.com/vi/ENrzD9HAZK4/mqdefault.jpg', duration: '2:07' },
    { title: 'Node.js Tutorial for Beginners', url: 'https://www.youtube.com/watch?v=TlB_eWDSMt4', channel: 'Programming with Mosh', thumbnail: 'https://img.youtube.com/vi/TlB_eWDSMt4/mqdefault.jpg', duration: '1:18:18' },
    { title: 'Node.js and Express.js Full Course', url: 'https://www.youtube.com/watch?v=Oe421EPjeBE', channel: 'freeCodeCamp.org', thumbnail: 'https://img.youtube.com/vi/Oe421EPjeBE/mqdefault.jpg', duration: '8:16:54' },
  ],
  typescript: [
    { title: 'TypeScript in 100 Seconds', url: 'https://www.youtube.com/watch?v=zQnBQ4tB3ZA', channel: 'Fireship', thumbnail: 'https://img.youtube.com/vi/zQnBQ4tB3ZA/mqdefault.jpg', duration: '2:44' },
    { title: 'TypeScript Course for Beginners', url: 'https://www.youtube.com/watch?v=BwuLxPH8IDs', channel: 'Academind', thumbnail: 'https://img.youtube.com/vi/BwuLxPH8IDs/mqdefault.jpg', duration: '3:17:02' },
  ],
  algorithms: [
    { title: 'Data Structures and Algorithms in 15 minutes', url: 'https://www.youtube.com/watch?v=oz9cEqFynHU', channel: 'NeetCode', thumbnail: 'https://img.youtube.com/vi/oz9cEqFynHU/mqdefault.jpg', duration: '15:22' },
    { title: 'Algorithms Course - Graph Theory', url: 'https://www.youtube.com/watch?v=09_LlHjoEiY', channel: 'freeCodeCamp.org', thumbnail: 'https://img.youtube.com/vi/09_LlHjoEiY/mqdefault.jpg', duration: '7:34:05' },
  ],
  css: [
    { title: 'CSS in 100 Seconds', url: 'https://www.youtube.com/watch?v=OEV8gMkCHXQ', channel: 'Fireship', thumbnail: 'https://img.youtube.com/vi/OEV8gMkCHXQ/mqdefault.jpg', duration: '2:16' },
    { title: 'CSS Full Course for Beginners', url: 'https://www.youtube.com/watch?v=n4R2E7O-Ngo', channel: 'Bro Code', thumbnail: 'https://img.youtube.com/vi/n4R2E7O-Ngo/mqdefault.jpg', duration: '11:33:15' },
  ],
  default: [
    { title: 'How to Learn to Code - Best Resources', url: 'https://www.youtube.com/watch?v=mvK0UzFNw1Q', channel: 'CS Dojo', thumbnail: 'https://img.youtube.com/vi/mvK0UzFNw1Q/mqdefault.jpg', duration: '12:02' },
    { title: 'Computer Science Basics Explained', url: 'https://www.youtube.com/watch?v=SzJ46YA_RaA', channel: 'TED', thumbnail: 'https://img.youtube.com/vi/SzJ46YA_RaA/mqdefault.jpg', duration: '8:04' },
    { title: 'How does the Internet work?', url: 'https://www.youtube.com/watch?v=x3c1ih2NJEg', channel: 'Lesics', thumbnail: 'https://img.youtube.com/vi/x3c1ih2NJEg/mqdefault.jpg', duration: '9:33' },
  ],
};

function getTopicKey(topic) {
  const lower = topic.toLowerCase();
  for (const key of Object.keys(FALLBACK_VIDEOS)) {
    if (key !== 'default' && lower.includes(key)) return key;
  }
  return 'default';
}

export async function fetchVideos(topic, level = 'beginner') {
  if (!process.env.YOUTUBE_API_KEY) {
    const key = getTopicKey(topic);
    return FALLBACK_VIDEOS[key] || FALLBACK_VIDEOS.default;
  }

  try {
    const query = encodeURIComponent(`${topic} ${level} tutorial`);
    const res = await axios.get(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&maxResults=6&relevanceLanguage=en&videoDuration=medium&key=${process.env.YOUTUBE_API_KEY}`
    );

    return res.data.items.map(item => ({
      title: item.snippet.title,
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      channel: item.snippet.channelTitle,
      thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
      duration: '',
    }));
  } catch (err) {
    console.error('[YouTube] API error, falling back:', err.message);
    const key = getTopicKey(topic);
    return FALLBACK_VIDEOS[key] || FALLBACK_VIDEOS.default;
  }
}
