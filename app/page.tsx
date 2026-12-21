"use client";

import { useEffect, useRef, useState } from "react";
import { initMap } from "@/utils/main";
import { handleMenuAction } from "@/utils/menu";
import { TripParams } from "@/utils/types";
import { Trip } from "@/utils/trip";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
	faBars, 
	faTimes, 
	faChevronUp, 
	faChevronDown, 
	faChevronLeft, 
	faChevronRight 
} from "@fortawesome/free-solid-svg-icons";

export default function MapPage() {
	const mapRef = useRef<HTMLDivElement>(null);
	const sidebarRef = useRef<HTMLElement>(null);
	
	const [targetTrip, setTargetTrip] = useState<TripParams | null>(null);
	const [currentAction, setCurrentAction] = useState<string>("goHome");
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
	const [openDropdown, setOpenDropdown] = useState<string | null>(null);
	const [openSubDropdown, setOpenSubDropdown] = useState<string | null>(null);
	const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

	useEffect(() => {
		if (mapRef.current) {
			initMap(mapRef.current);
		}
	}, []);

	const closeMenus = () => {
		setIsMobileMenuOpen(false);
		setOpenDropdown(null);
		setOpenSubDropdown(null);
	};

	const onMenuClick = async (action: string) => {
		setCurrentAction(action);
		closeMenus();
		setIsSidebarOpen(true);
		await handleMenuAction(action, setTargetTrip, sidebarRef.current); 
	};

	const toggleDropdown = (name: string) => {
		setOpenDropdown((prev) => {
			const next = prev === name ? null : name;
			if (next !== "family") {
				setOpenSubDropdown(null);
			}
			return next;
		});
	};

	const toggleSubDropdown = (name: string) => {
		setOpenSubDropdown((prev) => (prev === name ? null : name));
	};

	return (
		<div
			className="page-container"
			style={{
				display: "flex",
				flexDirection: "column",
				height: "100vh",
				overflow: "hidden",
			}}
		>
			<header
				className="header"
				style={{
					flexShrink: 0,
					position: "relative",
					zIndex: 1000,
				}}
			>
				<nav className="navbar">
					<div className="navbar-header">
						<button onClick={() => onMenuClick("goHome")} className="nav-btn brand-btn">
							Paul and Denise Babin & Family — Memories
						</button>
						<button
							className="hamburger-btn"
							onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
							aria-label="Toggle navigation menu"
						>
							<FontAwesomeIcon icon={isMobileMenuOpen ? faTimes : faBars} />
						</button>
					</div>

					<ul className={`nav-links ${isMobileMenuOpen ? "mobile-open" : ""}`}>
						<li className={`dropdown ${openDropdown === "denise" ? "active" : ""}`}>
							<button type="button" className="dropdown-btn" onClick={() => toggleDropdown("denise")}>
								Denise
							</button>
							<div className="dropdown-content">
								<a href="/slideshow?showId=denisebefore" target="_blank" rel="noopener noreferrer" className="dropdown-item" onClick={closeMenus}>
									Photos with Denise before I met her in 2001
								</a>
								<a href="/slideshow?showId=deniseafter" target="_blank" rel="noopener noreferrer" className="dropdown-item" onClick={closeMenus}>
									Photos with Denise After I met her in 2001
								</a>
								<a href="/slideshow?showId=2001wedding" target="_blank" rel="noopener noreferrer" className="dropdown-item" onClick={closeMenus}>
									2001 civil wedding photos in Saint John
								</a>
								<a href="/slideshow?showId=2002wedding" target="_blank" rel="noopener noreferrer" className="dropdown-item" onClick={closeMenus}>
									2002 church wedding photos in Moncton
								</a>
							</div>
						</li>
						<li className={`dropdown family-dropdown ${openDropdown === "family" ? "active" : ""}`}>
							<button className="dropdown-btn" onClick={() => toggleDropdown("family")}>Family memories</button>
							<div className="dropdown-content">
								<button onClick={() => onMenuClick("albums")} className="dropdown-item">Albums</button>
								<a href="/slideshow?showId=margaret" target="_blank" rel="noopener noreferrer" className="dropdown-item" onClick={closeMenus}>
									Margaret
								</a>
								<div className={`sub-dropdown ${openSubDropdown === "edmond" ? "active" : ""}`}>
									<button type="button" className="dropdown-item sub-dropdown-btn" onClick={() => toggleSubDropdown("edmond")}>
										<span>Edmond</span>
										<FontAwesomeIcon icon={openSubDropdown === "edmond" ? faChevronDown : faChevronLeft} />
									</button>
									<div className="sub-dropdown-content">
										<a href="/slideshow?showId=edmondpre" target="_blank" rel="noopener noreferrer" className="dropdown-item" onClick={closeMenus}>
											Photos with Edmond pre 1942
										</a>
										<a href="/slideshow?showId=service" target="_blank" rel="noopener noreferrer" className="dropdown-item" onClick={closeMenus}>
											Edmond&apos;s army service records 1942 to 1945
										</a>
										<a href="/viewpdf" target="_blank" rel="noopener noreferrer" className="dropdown-item" onClick={closeMenus}>
											Edmond&apos;s army unit War Diary 1944 to 1945
										</a>
										<button onClick={() => onMenuClick("unitmap")} className="dropdown-item">
											Edmond&apos;s army unit map of movements 1944 to 1945
										</button>
										<a href="/slideshow?showId=edmondpost" target="_blank" rel="noopener noreferrer" className="dropdown-item" onClick={closeMenus}>
											Photos with Edmond post 1945
										</a>
									</div>
								</div>
							</div>
						</li>
						<li>
							<button onClick={() => onMenuClick("ShowHomes")} className="nav-btn">
								Places I have lived
							</button>
						</li>
						<li className={`dropdown ${openDropdown === "trips" ? "active" : ""}`}>
							<button className="dropdown-btn" onClick={() => toggleDropdown("trips")}>Trips</button>
							<div className="dropdown-content">
								<button onClick={() => onMenuClick("CtoUKandBack")} className="dropdown-item">Voyage to UK and back</button>
								<button onClick={() => onMenuClick("Newfoundland")} className="dropdown-item">1987 Trip around Newfoundland with Mum and Nigel</button>
								<button onClick={() => onMenuClick("Ontario")} className="dropdown-item">1989 Trip around Ontario with Mum</button>
								<button onClick={() => onMenuClick("StoOn1")} className="dropdown-item">1990 Trip to Ontario</button>
								<button onClick={() => onMenuClick("StoOn2")} className="dropdown-item">2000 Trip to Ontario</button>
								<button onClick={() => onMenuClick("CapeBreton")} className="dropdown-item">2001 Trip to Cape Breton with Denise</button>
								<button onClick={() => onMenuClick("England")} className="dropdown-item">2002 Trip to England with Denise</button>
								<button onClick={() => onMenuClick("StoNF")} className="dropdown-item">2008 Trip to Niagara Falls with Denise</button>
							</div>
						</li>
						<li>
							<button onClick={() => onMenuClick("Places")} className="nav-btn">Places I or family have been</button>
						</li>
						<li>
							<Link href="/about" className="nav-btn" onClick={() => setIsMobileMenuOpen(false)}>About
							</Link>
						</li>
					</ul>
				</nav>
			</header>

			<div
				className="main-layout"
				style={{
					flex: 1,
					minHeight: 0,
					overflow: "hidden",
				}}
			>
				<aside 
					ref={sidebarRef} 
					id="sidebar" 
					key={currentAction} 
					className={`aside ${isSidebarOpen ? "expanded" : "collapsed"}`}
				>
					{/* Collapsible Header Bar */}
					<div className="aside-toggle-bar">
						<span className="aside-toggle-title">
							{isSidebarOpen ? "Details" : "Tap to view details"}
						</span>
						<button
							type="button"
							className="aside-toggle-btn"
							onClick={() => setIsSidebarOpen(!isSidebarOpen)}
							aria-label={isSidebarOpen ? "Collapse details panel" : "Expand details panel"}
						>
							<span className="desktop-icon">
								<FontAwesomeIcon icon={isSidebarOpen ? faChevronLeft : faChevronRight} />
							</span>
							<span className="mobile-icon">
								<FontAwesomeIcon icon={isSidebarOpen ? faChevronDown : faChevronUp} />
							</span>
						</button>
					</div>

					{/* Scrollable Content */}
					<div className="aside-content">
						{currentAction !== "albums" && (
							targetTrip ? (
								<Trip params={targetTrip} />
							) : (
								<h5 className="first-element">
									This website is dedicated to the memory of my wife, Denise, who was born on March 27, 1961. <br /><br />
									We were married on October 20, 2001, in a civil ceremony at Irving Nature Park in Saint John, and we later renewed our vows in a church ceremony at Église Notre-Dame-de-la-Paix in Moncton on May 17, 2002.<br /><br />
									In the all too short 24 years of our marriage we had a lot of adventures, some of which are shown on this website. <br /><br />
									We also had sadness and poor health, but with our love of each other we managed to keep going until Denise passed away on December 24th 2025.<br />
									<br /><br />
									Also included in the website are photos and memories of my mother, Margaret and my father Edmond along with album collection sorted by location.<br />
									<br />
									There are maps of where &apos;Places I have lived&apos;, &apos;Trips&apos; and &apos;Places I or family have been&apos; before and after meeting Denise, with clickable markers that sometimes include a direct way to view an album of photos.
								</h5>
							)
						)}
					</div>
				</aside>
				<main 
					ref={mapRef} 
					id="map" 
					className="map-container" 
					style={{ display: currentAction === "albums" || currentAction === "goHome" ? "none" : "block" }}
				/>
				<div
					id="albums-container"
					className="map-container"
					style={{
						display: currentAction === "albums" ? "block" : "none",
						flex: 1,
						height: "100%",
						overflowY: "auto",
						padding: "1.5rem",
						backgroundColor: "#f9fafb",
					}}
				/>
				<div
					id="home-image-container"
					className="map-container"
					style={{
						display: currentAction === "goHome" ? "flex" : "none",
						flex: 1,
						height: "100%",
						alignItems: "center",
						justifyContent: "center",
						overflow: "hidden",
						backgroundColor: "#A7F2B5",
					}}
				>
					<img
						src="/images/coll.jpg"
						alt="Family memories collage"
						style={{
							maxWidth: "100%",
							maxHeight: "100%",
							objectFit: "contain",
						}}
					/>
				</div>
			</div>
		</div>
	);
}
