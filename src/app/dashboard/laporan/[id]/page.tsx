"use client";
import ReportDetailClient from "@/components/ReportDetailClient";
import { useParams } from "next/navigation";
export default function ReportPage(){const params=useParams<{id:string}>();return <ReportDetailClient reportId={params.id}/>;}
