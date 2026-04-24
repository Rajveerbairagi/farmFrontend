"use client";

import { useEffect } from "react";
import initScene from "@/lib/threeScene";

export default function TractorScene() {
  useEffect(() => {
    initScene();
  }, []);

  return null;
}
