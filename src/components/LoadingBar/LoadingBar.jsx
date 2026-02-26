"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import NProgress from "nprogress";
import "nprogress/nprogress.css";

NProgress.configure({ showSpinner: false, trickleSpeed: 200 });

export default function LoadingBar() {
    const pathname = usePathname();

    useEffect(() => {
        // Start loading
        NProgress.start();
        // Complete after a short delay to prevent flicker
        const timer = setTimeout(() => NProgress.done(), 500);

        return () => clearTimeout(timer);
    }, [pathname]);

    return null;
}
