"use client";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import CasinoCategoryGameDetails from "@/components/CasinoCategoryGame";
import { MenuTabs } from "@/components/LatestEvents";

export default function CasinoCategoryGame() {
    const { sportId } = useParams();
    const [sId, setSId] = useState(sportId);

    useEffect(() => {
        if (!sId && !sId?.length > 0) {
            // update logic here
            // notFound();
        } else {
            setSId(sportId);
        }
    }, [sportId]);

    return (
        <div className="home-page">
            <MenuTabs />
            <div className="center-container">
                <CasinoCategoryGameDetails id={sId} />
            </div>
        </div>
    );
}
