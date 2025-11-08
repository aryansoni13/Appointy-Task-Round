// src/app/api/items/route.ts
import { NextResponse } from "next/server";
import { processAndSaveItem } from "@/lib/ai-pipeline";
import dbConnect from "@/lib/mongodb";
import Item from "@/lib/models/item.model";
// Note: Authentication removed for now. Reintroduce when NextAuth is configured.

export async function GET() {
  try {
    await dbConnect();
    
    const items = await Item.find({})
      .sort({ createdAt: -1 })
      .limit(100);
    
    return NextResponse.json(items);
  } catch (error) {
    console.error("Error fetching items:", error);
    return NextResponse.json(
      { error: "Failed to fetch items" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const type = formData.get("type");
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const tags = (formData.get("tags") as string)
      ?.split(",")
      .map((tag) => tag.trim());

    let itemData: any = {
      text: title || description, // Use title or description as text content
      metadata: {
        // Use keys expected by the AI pipeline: title, description, tags
        title: title || undefined,
        description: description || undefined,
        tags: tags || [],
      },
    };

    if (type === "link") {
      const url = formData.get("url") as string;
      itemData.url = url;
    } else if (type === "image") {
      const file = formData.get("file") as File;
      if (file) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const base64Image = `data:${file.type};base64,${buffer.toString("base64")}`;
        itemData.imageBase64 = base64Image;
        itemData.metadata.fileName = file.name;
        itemData.metadata.fileType = file.type;
        itemData.metadata.fileSize = file.size;
      }
    }

    console.log("Saving item with data:", itemData);
    const savedItem = await processAndSaveItem(itemData);
    console.log("Item saved successfully:", savedItem._id);
    
    return NextResponse.json(savedItem);
  } catch (error) {
    console.error("Error saving item:", error);
    return NextResponse.json(
      { 
        error: "Failed to save item",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
