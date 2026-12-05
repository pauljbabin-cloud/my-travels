import { NextResponse } from "next/server";
import { db } from "@/src/prisma/db";

const EXCLUDED_ALBUMS = new Set([
    "2001wedding",
    "2002wedding",
    "edmondpost",
	"edmondpre",
	"margaret",
	"service",
	"denisebefore",
	"deniseafter",
]);

// GET all albums (excluding specific folders)
export async function GET() {
    try {
        const albums = await db.orm.public.Albums.all();

        const filteredAlbums = albums
            .filter((item) => !EXCLUDED_ALBUMS.has(item.album.trim().toLowerCase()))
            .sort((a, b) => a.album.localeCompare(b.album));

        return NextResponse.json(filteredAlbums, {
            status: 200
        });
    } catch (error) {
        console.error("Failed to fetch albums:", error);
        return NextResponse.json({
            error: "Internal Server Error"
        }, {
            status: 500
        });
    }
}

// POST a new album
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { album, description } = body;

        if (!album || !description) {
            return NextResponse.json({
                error: "Missing required fields"
            }, {
                status: 400
            });
        }

        const newAlbum = await db.orm.public.Albums.create({
            album,
            description
        });

        return NextResponse.json(newAlbum, {
            status: 201
        });
    } catch (error) {
        console.error("Failed to create album:", error);
        return NextResponse.json({
            error: "Internal Server Error"
        }, {
            status: 500
        });
    }
}
