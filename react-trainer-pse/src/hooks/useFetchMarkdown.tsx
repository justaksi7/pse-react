import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

export function useFetchMarkdown(showExplanation: boolean): string {
    const [markdown, setMarkdown] = useState<string>("");
    const location = useLocation();

    useEffect(() => {
        if (!showExplanation) return;

        const pathSegment = location.pathname.split("/")[1] || "home";
        const filePath = `/${pathSegment}.md`;

        fetch(filePath)
            .then((res) => res.ok ? res.text() : Promise.reject("Datei nicht gefunden"))
            .then((data) => setMarkdown(data))
            .catch(() => setMarkdown("# Keine Erklärung verfügbar."));
    }, [showExplanation, location]);

    return markdown;
}
