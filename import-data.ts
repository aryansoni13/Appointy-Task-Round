import mongoose from 'mongoose';
import 'dotenv/config';

// 1. Your Google Drive image links
const driveLinks = [
  "https://drive.google.com/file/d/18WwckjboOR5ferran_Y3NReVAp8H6j1n/view?usp=drive_link",
  "https://drive.google.com/file/d/1D65SvrMXujC_D7J9dkT-__vZVdinvzQa/view?usp=drive_link",
  "https://drive.google.com/file/d/18_VRmv9Qq5dyMA8dS_qu-kXrkQWD_O14/view?usp=drive_link",
  "https://drive.google.com/file/d/1f2vmz4nzce_gEcKitPvQ4keKxr9G-0NN/view?usp=drive_link",
  "https://drive.google.com/file/d/115dIxITL9IRK_QDC9EwROBAvvrUyOt5-/view?usp=drive_link",
  "https://drive.google.com/file/d/1TaQgx0tZOry63XCYKaCpKGDPOZou92l3/view?usp=drive_link",
  "https://drive.google.com/file/d/16USzYQaqoiH3xbU0o045sVnTPbftGvPv/view?usp=drive_link",
  "https://drive.google.com/file/d/1hJw5yJHJe3imROkKF87maxebBhlF8AUX/view?usp=drive_link",
  "https://drive.google.com/file/d/1Bxswd-KpfDPtBvkc1qeDTSNTOxIpLOsu/view?usp=drive_link",
  "https://drive.google.com/file/d/1Y8J83eplqOVaUOyvTHwiv3S-FbAzJqf-/view?usp=drive_link",
  "https://drive.google.com/file/d/1VwlnCCeO6eKIXtUI0ctCO-JNnRyMzqIz/view?usp=drive_link",
  "https://drive.google.com/file/d/1aNI1Ro5PzKmaY4wCjx8NCUdDc66lnVW-/view?usp=drive_link",
  "https://drive.google.com/file/d/1lw2pLVYoZrLfNhyISbmW0FcvjB1fKUrD/view?usp=drive_link",
  "https://drive.google.com/file/d/1FGMdyInhCp_c67QneuMmNRfK0DTfW4yP/view?usp=drive_link",
  "https://drive.google.com/file/d/1WPx7AuB9FxynCTkQ8SW2dMVimZcykaxU/view?usp=drive_link"
];

// 2. Your article and other links (using valid contentType enum values)
const webLinks = [
  { title: "Best Beaches on Praslin Seychelles", sourceUrl: "https://amanda-wanders.com/best-beaches-on-praslin-seychelles/", contentType: "article" },
  { title: "Karpathy Vibe Coding Menugen", sourceUrl: "https://karpathy.bearblog.dev/vibe-coding-menugen/", contentType: "article" },
  { title: "Wired: AI-Generated Medium Posts Content Moderation", sourceUrl: "https://www.wired.com/story/ai-generated-medium-posts-content-moderation/", contentType: "article" },
  { title: "Kimi K2 Thinking", sourceUrl: "https://moonshotai.github.io/Kimi-K2/thinking.html", contentType: "article" },
  { title: "MiniMax AI Twitter Thread", sourceUrl: "https://x.com/MiniMax__AI/status/1985375617622454566", contentType: "link" },
  { title: "Spacedj App", sourceUrl: "https://spacedj-363947264390.us-west1.run.app/", contentType: "link" },
  { title: "Arxiv Paper 1", sourceUrl: "https://arxiv.org/html/2402.13521v1", contentType: "article" },
  { title: "Arxiv Paper 2", sourceUrl: "https://arxiv.org/html/2509.01313v2", contentType: "article" },
  { title: "Colonist.io", sourceUrl: "https://colonist.io/", contentType: "link" },
  { title: "UploadThing", sourceUrl: "https://uploadthing.com/", contentType: "link" },
  { title: "YouTube Video", sourceUrl: "https://www.youtube.com/watch?v=WJRf7dh5Zws", contentType: "video" },
  { title: "Gergely Orosz LinkedIn", sourceUrl: "https://www.linkedin.com/in/gergelyorosz/", contentType: "link" }
];

// Helper function
function driveLinkToImageUrl(driveLink: string): string | null {
  const match = driveLink.match(/\/d\/([^/]+)\//);
  if (match && match[1]) {
    return `https://drive.google.com/uc?id=${match[1]}`;
  }
  return null;
}

async function main() {
  // Dynamic import - tsx handles the path resolution
  const itemModule = await import('./src/lib/models/item.model');
  const Item = itemModule.default;

  const imageItems = driveLinks.map((link, idx) => ({
    sourceType: "image" as const,
    title: `Drive Image #${idx + 1}`,
    imageUrl: driveLinkToImageUrl(link) ?? "",
    contentType: "image" as const,
    embedding: Array(768).fill(0.1), // Placeholder embedding (768 dimensions)
    aiTags: []
  }));

  const webLinkItems = webLinks.map(link => ({
    sourceType: "url" as const,
    sourceUrl: link.sourceUrl,
    title: link.title,
    contentType: link.contentType as 'article' | 'note' | 'image' | 'video' | 'product' | 'link' | 'unknown',
    embedding: Array(768).fill(0.1), // Placeholder embedding (768 dimensions)
    aiTags: []
  }));

  const items = [...imageItems, ...webLinkItems];

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined in .env');
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB!');
    const result = await Item.insertMany(items);
    console.log(`✔️ Inserted ${result.length} items successfully.`);
  } catch (err) {
    console.error('❌ Error uploading items to MongoDB:', err);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
}

main();