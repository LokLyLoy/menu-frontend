"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAdminTokenSync } from "@/utils/auth";

const ProtectAdmin = ({ children }) => {
    const router = useRouter();
    const [authChecked, setAuthChecked] = useState(false);

    useEffect(() => {
        const token = getAdminTokenSync();

        if (!token) {
            router.replace("/admin/login");
        } else {
            setAuthChecked(true);
        }
    }, [router]);

    if (!authChecked) return null;

    return <>{children}</>;
};

export default ProtectAdmin;
