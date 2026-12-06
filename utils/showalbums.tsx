export interface AlbumRecord {
	id: number;
	album: string;
	description: string;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export async function ShowAlbums(sidebar?: HTMLElement | null) {
	const albumsContainer = document.getElementById("albums-container");
	if (!albumsContainer) return;

	// Helper to always grab the currently mounted .aside-content after React re-renders <aside key={currentAction}>
	const getAsideContent = () =>
		(document.querySelector("#sidebar .aside-content") as HTMLElement | null) ||
		(sidebar?.querySelector(".aside-content") as HTMLElement | null);

	const initialAside = getAsideContent();
	if (initialAside) {
		initialAside.innerHTML = `<h4 class="first-element">Loading albums...</h4>`;
	}
	albumsContainer.innerHTML = `<p style="padding: 1.5rem;">Loading albums...</p>`;

	try {
		// Fetch filtered albums from app/api/albums/route.ts
		const res = await fetch("/api/albums");
		if (!res.ok) {
			throw new Error(`Failed to fetch albums: ${res.status}`);
		}
		const albums: AlbumRecord[] = await res.json();

		// Re-query .aside-content now that React has finished mounting the new <aside> element
		const asideContent = getAsideContent();
		if (!asideContent) return;

		// Group albums by the first uppercase letter of the album name
		const grouped: Record<string, AlbumRecord[]> = {};
		for (const item of albums) {
			const firstChar = item.album.trim().charAt(0).toUpperCase();
			const letter = /[A-Z]/.test(firstChar) ? firstChar : "#";
			if (!grouped[letter]) {
				grouped[letter] = [];
			}
			grouped[letter].push(item);
		}

		// Build A-Z buttons/spans based on availability in the GET response
		const lettersHtml = ALPHABET.map((letter) => {
			const hasAlbums = Boolean(grouped[letter]?.length);

			if (hasAlbums) {
				return `<button 
					type="button" 
					class="album-letter-btn" 
					data-letter="${letter}"
					style="cursor: pointer; font-weight: bold; color: #0070f3; background: none; border: none; padding: 0.25rem 0.45rem; font-size: 1.15rem;"
				>${letter}</button>`;
			}

			return `<span 
				style="color: #9ca3af; padding: 0.25rem 0.45rem; font-size: 1.15rem; cursor: not-allowed; user-select: none;"
			>${letter}</span>`;
		}).join(" ");

		// Render message and A-Z list inside <div className="aside-content">
		asideContent.innerHTML = `
			<h4 class="first-element">Select from the available letters below, and the list will jump to it</h4>
			<div style="display: flex; flex-wrap: wrap; gap: 0.35rem; margin-top: 1rem;">
				${lettersHtml}
			</div>
		`;

		// Scroll directly inside #albums-container so the outer page and header never scroll off-screen
		asideContent.querySelectorAll<HTMLButtonElement>(".album-letter-btn").forEach((btn) => {
			btn.addEventListener("click", () => {
				const letter = btn.dataset.letter;
				const targetSection = document.getElementById(`album-group-${letter}`);
				if (targetSection && albumsContainer) {
					const topOffset = targetSection.offsetTop - albumsContainer.offsetTop;
					albumsContainer.scrollTo({
						top: topOffset,
						behavior: "smooth",
					});
				}
			});
		});

		// Render the albums list in the main area with clickable slideshow links
		const availableLetters = Object.keys(grouped).sort();
		if (availableLetters.length === 0) {
			albumsContainer.innerHTML = `<p style="padding: 1.5rem;">No albums available.</p>`;
			return;
		}

		albumsContainer.innerHTML = availableLetters
			.map((letter) => {
				const listItems = grouped[letter]
					.map(
						(item) => `
						<li style="padding: 0.85rem 1rem; background: #ffffff; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 0.75rem;">
							<a 
								href="/slideshow?showId=${encodeURIComponent(item.album)}" 
								target="_blank" 
								rel="noopener noreferrer"
								style="font-size: 1.1rem; font-weight: 600; color: #0070f3; text-decoration: none;"
							>
								${item.album}
							</a>
							${item.description ? `<p style="margin-top: 0.35rem; color: #374151;">${item.description}</p>` : ""}
						</li>
					`
					)
					.join("");

				return `
					<section id="album-group-${letter}" style="margin-bottom: 2rem;">
						<h2 style="border-bottom: 2px solid #d1d5db; padding-bottom: 0.25rem; margin-bottom: 1rem; font-size: 1.4rem;">
							${letter}
						</h2>
						<ul style="list-style: none; padding: 0; margin: 0;">
							${listItems}
						</ul>
					</section>
				`;
			})
			.join("");
	} catch (error) {
		console.error("Error loading albums:", error);
		const errorAside = getAsideContent();
		if (errorAside) {
			errorAside.innerHTML = `<h4 class="first-element">Unable to load albums.</h4>`;
		}
		albumsContainer.innerHTML = `<p style="padding: 1.5rem; color: #dc2626;">Error loading albums from the server.</p>`;
	}
}
