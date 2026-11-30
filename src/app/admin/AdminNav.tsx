"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCourses, IconEye, IconMoney, IconUsers } from "@/components/Icons";

export default function AdminNav() {
  const p = usePathname();
  const on = (h: string) => (h === "/admin" ? p === "/admin" || p.startsWith("/admin/courses") : p.startsWith(h)) ? "nv on" : "nv";
  return (
    <>
      <div className="navgrp">Manage</div>
      <Link className={on("/admin")} href="/admin"><IconCourses />Courses</Link>
      <Link className={on("/admin/learners")} href="/admin/learners"><IconUsers />Learners</Link>
      <Link className={on("/admin/sales")} href="/admin/sales"><IconMoney />Sales</Link>
      <div className="navgrp">Site</div>
      <Link className="nv" href="/"><IconEye />View site</Link>
    </>
  );
}
