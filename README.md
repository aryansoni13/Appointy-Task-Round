# Project Synapse - Your AI-Powered Second Brain

Welcome to Project Synapse, a private, AI-powered "second brain" that helps you capture, understand, and retrieve information seamlessly. This application uses AI to automatically classify, summarize, and tag content you save, making it easily searchable through natural language.

## Features

- **Capture Anything**: Save articles, text snippets, images, and links.
- **AI-Powered Normalization**: Content is automatically processed to extract key information, generate summaries, and create intelligent tags.
- **Visual Dashboard**: View all your saved items in a beautiful, Pinterest-like grid. Item cards are dynamically formatted based on content type.
- **Semantic Search**: Use natural language to find what you're looking for (e.g., "articles about AI I saved last month").
- **Browser Extension Simulation**: A sample UI to show how a browser extension would interact with the Synapse API.

## Tech Stack

- **Next.js 14** (App Router)
- **Tailwind CSS** & **ShadCN/UI**
- **MongoDB** & **Mongoose**
- **Genkit** with Google's Gemini models for AI processing

---

## Getting Started

Follow these steps to get your local development environment set up and running.

### Prerequisites

- Node.js (v18 or later)
- npm or yarn
- MongoDB Atlas account (or a local MongoDB instance)
- Google AI API Key

### 1. Clone the Repository

```bash
# Clone the repository to your local machine
git clone <repository-url>
cd project-synapse
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root of your project by copying the example file:

```bash
cp .env.example .env
```

Now, open the `.env` file and add your configuration:

```
# .env

# MongoDB connection string
# Get this from your MongoDB Atlas dashboard
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster-url>/synapse?retryWrites=true&w=majority"

# Google AI API Key for Genkit
# Get this from Google AI Studio
GOOGLE_API_KEY="YOUR_GOOGLE_AI_API_KEY"
```

### 4. Configure MongoDB Atlas

For vector search to work, you need to create a Search Index in your MongoDB Atlas collection.

1.  Navigate to your cluster in MongoDB Atlas.
2.  Go to the "Search" tab.
3.  Click "Create Search Index".
4.  Choose the "JSON Editor" configuration method and click "Next".
5.  Select the correct database and collection (`synapse` and `items`).
6.  Give the index a name (e.g., `vector_index`).
7.  Paste the following JSON configuration:

```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 768,
      "similarity": "cosine"
    }
  ]
}
```
**Note**: `numDimensions` should match the output dimensions of your embedding model. Google's `text-embedding-004` model uses 768 dimensions.

### 5. Run the Application

You can now start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:9002`.

### 6. Seed the Database (Optional)

To populate your dashboard with some initial data, you can call the seed endpoint. Open a new terminal and run:

```bash
curl -X POST http://localhost:9002/api/seed
```

This will add a few sample items to your database.

---

## How to Use

### Capturing Content

You can save content by sending a POST request to the `/api/save` endpoint.

**Example using `curl`:**

- **Save a text note:**
  ```bash
  curl -X POST http://localhost:9002/api/save \
  -H "Content-Type: application/json" \
  -d '{"text": "The greatest glory in living lies not in never falling, but in rising every time we fall. -Nelson Mandela"}'
  ```

- **Save a URL:**
  ```bash
  curl -X POST http://localhost:9002/api/save \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.theverge.com/2023/5/26/23738410/openai-sam-altman-world-tour-ai-regulation"}'
  ```

### Searching Content

The dashboard provides a search bar for natural language queries.

**Example Search Queries:**

- `My note about Nelson Mandela`
- `tech articles`
- `shoes that I saved`
- `What did I save about AI regulation?`

### Browser Extension

The `/extension` directory contains a simulation of a browser extension. To try it out:

1.  Open Google Chrome and navigate to `chrome://extensions`.
2.  Enable "Developer mode".
3.  Click "Load unpacked" and select the `extension` folder from this project.
4.  You will see the SynapseAI icon in your toolbar. Click it to open the popup.

**Note**: The extension is a UI simulation and does not have full functionality. Its actions will log to the browser's developer console.

## Deployment

This application is ready to be deployed on platforms like Vercel or Firebase App Hosting.

- **Environment Variables**: Make sure to set up the `MONGODB_URI` and `GOOGLE_API_KEY` in your hosting provider's environment variable settings.
- **Build Command**: `npm run build`
- **Start Command**: `npm start`
