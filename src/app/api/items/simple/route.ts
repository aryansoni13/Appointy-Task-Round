import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Item from "@/lib/models/item.model";

// Simple route to add items without AI processing (for testing)
export async function POST(request: Request) {
  try {
    await dbConnect();
    
    const formData = await request.formData();
    const type = formData.get("type");
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const tags = (formData.get("tags") as string)
      ?.split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    let itemData: any = {
      title: title || "Untitled",
      description: description || "",
      aiTags: tags || [],
      contentType: type === "image" ? "image" : "link",
      embedding: Array(768).fill(0), // Dummy embedding
    };

    if (type === "link") {
      const url = formData.get("url") as string;
      itemData.sourceType = "url";
      itemData.sourceUrl = url;
      itemData.rawText = url;
    } else if (type === "image") {
      const file = formData.get("file") as File;
      if (file) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const base64Image = `data:${file.type};base64,${buffer.toString("base64")}`;
        itemData.sourceType = "image";
        itemData.imageBase64 = base64Image;
        itemData.rawText = "Image content";
      }
    }

    console.log("Creating item:", itemData);
    const newItem = new Item(itemData);
    await newItem.save();
    console.log("Item saved:", newItem._id);
    
    return NextResponse.json({ success: true, item: newItem });
  } catch (error) {
    console.error("Error saving item:", error);
    return NextResponse.json(
      { 
        success: false,
        error: "Failed to save item",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
