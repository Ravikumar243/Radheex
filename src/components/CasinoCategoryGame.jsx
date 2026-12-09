import { useEffect, useMemo, useRef, useState } from "react";
import "./SportsTabs.css";
import {
    getCasinoDataList,
    getFeaturedGames,
    getSoftapiGamesUrl,
} from "@/services/dashboard";
import { useUser } from "@/Context/UserProvider";
import { getLocalStorage } from "@/libs/utils";
import CasinoListItem from "./CasinoListItem";
import { showToast } from "@/libs/toast-utilis";
const STORAGE_URL = import.meta.env.VITE_API_STORAGE;

// const STORAGE_URL = "https://sportexchange.online/sport/";
// const STORAGE_URL = "https://allpanelex.site/sport/";

// const STORAGE_URL = `${window.location.origin}/sport/`;

const CasinoCategoryGameDetails = ({ id }) => {
    console.log("id", id)
    const { user, interCasino } = useUser();
    const isInterCasinoActive =
        interCasino !== false &&
        interCasino !== "false" &&
        interCasino !== 0 &&
        user?.interCasino !== false &&
        user?.interCasino !== "false" &&
        user?.interCasino !== 0;
    const [casinoData, setCasinoData] = useState([]);
    const [featuredGames, setFeaturedGames] = useState([])
    const [loading, setLoading] = useState(false);
    const [showLiveTv, setShowLiveTv] = useState(true);
    const fetchedTabs = useRef(new Set());
    const [gameURL, setGameURL] = useState(null);
    const [tvName, setTvName] = useState("");

    const fetchCasinoDataNew = async () => {
        try {
            setLoading(true)
            const data = getLocalStorage();
            const user = data?.user;

            const param = {
                gmid: 35,
                ismob: 1,
            };

            if (user?.parent) {
                param.parent = user.parent;
            }

            const casino = await getCasinoDataList(param);
            // console.log("getCasinoDataList", casino?.t1)
            setCasinoData(
                casino?.t1
            );

        } catch (error) {
            console.error("Error fetching casino data:", error);
        } finally {
            setLoading(false)
        }
    };

    useEffect(() => {
        const allowedTabs = [
            "baccarat",
            "32_Cards",
            "teenpatti",
            "poker",
            "Lucky_7",
        ];

        if (
            id !== "crash" &&
            allowedTabs.includes(id) &&
            !fetchedTabs.current.has(id)
        ) {
            fetchCasinoDataNew();

            fetchedTabs.current.add(id);
        }

    }, [id]);

    useEffect(() => {
        const fetchGames = async () => {
            try {
                setLoading(true);
                const res = await getFeaturedGames();
                setFeaturedGames(res?.data?.games || []);
                setLoading(false);
            } catch (error) {
                setLoading(false);
                console.error("Error fetching brand games:", error);
            }
        };
        if (id === "crash") {
            fetchGames();
        }
    }, [id]);


    const groupNames = [
        "baccarat",
        "32 Cards",
        "teenpatti",
        "poker",
        "Lucky 7"
    ];

    const casinoDataGroupedData = groupNames.reduce((acc, key) => {
        acc[key] = casinoData.filter((item) =>
            item.gname?.toLowerCase().includes(key.toLowerCase())
        );

        return acc;
    }, {});



    const handleGameLaunch = async (gameId, gameName) => {
        try {
            if (!isInterCasinoActive) {
                showToast.error("access has been blocked by upline");
                return;
            }
            if (
                id === "crash" &&
                user?.role === "demo"
            ) {
                showToast.error(
                    "Sorry for inconvenience! USE Real ID to play all these games."
                );

                return;
            }
            setLoading(true);

            setTvName(gameName);

            const res = await getSoftapiGamesUrl(gameId);

            const launchUrl = res?.data?.url || res?.data || res?.url;

            if (launchUrl) {
                setGameURL(launchUrl);
                setShowLiveTv(true);
            } else {
                showToast.error("Failed to launch game: Launch URL not found.");
            }

            setLoading(false);

        } catch (error) {
            setLoading(false);
            showToast.error(error?.message || "Error launching game");
            console.error("Error launching game:", error);
        }
    };

    const liveTvIframe = useMemo(() => {
        if (!gameURL || !showLiveTv) return null;

        return (
            <div style={{ width: "100%" }}>
                <div
                    style={{
                        backgroundColor: "#055781",
                        color: "#fff",
                        padding: "10px 15px",
                        fontSize: "18px",
                        fontWeight: "600",
                        borderTopLeftRadius: "4px",
                        borderTopRightRadius: "4x",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <span>{`Live Game : ${tvName}`}</span>

                    <button
                        onClick={() => setShowLiveTv(false)}
                        style={{
                            background: "transparent",
                            border: "none",
                            color: "#fff",
                            fontSize: "22px",
                            cursor: "pointer",
                            fontWeight: "bold",
                            lineHeight: "1",
                        }}
                    >
                        ×
                    </button>
                </div>

                <iframe
                    src={gameURL}
                    allow="autoplay"
                    style={{
                        width: "100%",
                        height: "80vh",
                        border: "none",
                        display: "block",
                    }}
                />
            </div>
        );
    }, [gameURL, showLiveTv]);

    const categoryMap = {
        baccarat: "baccarat",
        "32_Cards": "32 Cards",
        teenpatti: "teenpatti",
        poker: "poker",
        Lucky_7: "Lucky 7",
    };

    const selectedGames = casinoDataGroupedData?.[categoryMap[id]] || [];

    return (
        <>
            <div>
                {liveTvIframe}
            </div>
            {id === "crash" ?
                <>
                    <div className="home-page-casino-list mt-2">
                        {loading ? (
                            <div className="text-center w-100 py-5">
                                <div className="spinner-border text-primary" role="status" />
                            </div>
                        ) : featuredGames?.length > 0 ? (
                            <div className="casino-list">
                                {featuredGames.map((game, index) => (
                                    <CasinoListItem
                                        key={index}
                                        name={game?.gameName}
                                        image={game?.image}
                                        link="#"
                                        isLock={!user?.role?.length > 0}
                                        errorMessage="Please login to access!"
                                        onClick={() => {
                                            handleGameLaunch(
                                                game?.gameId,
                                                game?.gameName
                                            )
                                        }}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center w-100 py-5 text-white">
                                No games found
                            </div>
                        )}
                    </div>
                </>

                :
                <>
                    <div className="home-page-casino-list mt-2">

                        {loading ? (
                            <div className="text-center w-100 py-5">
                                <div className="spinner-border text-primary" role="status" />
                            </div>

                        ) : selectedGames?.length > 0 ? (

                            <div className="casino-list">

                                {selectedGames.map((game, index) => (

                                    <CasinoListItem
                                        key={index}
                                        name={game?.gname}
                                        gmId={game?.gmid}
                                        image={
                                            game?.imgUrl
                                                ? `${STORAGE_URL}${game?.imgUrl}`
                                                : `/casino-icons/lc/${game?.imgpath}`
                                        }
                                        link={`/casino/${game?.gmid}`}
                                        isLock={!user?.role?.length > 0}
                                        errorMessage="Please login to access!"
                                    />

                                ))}

                            </div>

                        ) : (

                            <div className="text-center w-100 py-5 text-white">
                                No games found
                            </div>

                        )}

                    </div>
                </>
            }
        </>
    );
};

export default CasinoCategoryGameDetails;