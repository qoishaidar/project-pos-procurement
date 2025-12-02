"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AppSidebar } from "@/components/layout/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Briefcase, Package, Wrench, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { 
  Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, 
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid, Legend 
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

type Project = {
  id?: number;
  project_code: string;
  client_name: string;
  end_date?: Date;
  status: "DRAFT" | "ONGOING" | "COMPLETED";
};

type RecentProject = {
  project_code: string;
  client_name: string;
  status: string;
  created_at: string;
}

type Stats = {
  projectCount: number | null;
  itemCount: number | null;
  serviceCount: number | null;
}

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [ongoingProjects, setOngoingProjects] = useState<Project[]>([]);
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([]);
  const [stats, setStats] = useState<Stats>({ projectCount: 0, itemCount: 0, serviceCount: 0 });
  const [allProjects, setAllProjects] = useState<any[]>([]);
  const [allInvoices, setAllInvoices] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session) {
        router.push("/login");
        return;
      }
      setSession(sessionData.session);

      const [
        { data: projectsData, error: projectsError },
        { count: projectCount },
        { count: itemCount },
        { count: serviceCount },
        { data: recentProjectsData, error: recentProjectsError },
        { data: allProjectsData },
        { data: allInvoicesData }
      ] = await Promise.all([
        supabase.from('Project').select('id, project_code, client_name, end_date, status').eq('status', 'ONGOING').limit(3).order('end_date', { ascending: true }),
        supabase.from('Project').select('*', { count: 'exact', head: true }),
        supabase.from('ItemCatalog').select('*', { count: 'exact', head: true }),
        supabase.from('ServiceCatalog').select('*', { count: 'exact', head: true }),
        supabase.from('Project').select('project_code, client_name, created_at, status').order('created_at', { ascending: false }).limit(5),
        supabase.from('Project').select('status, client_name, created_at'),
        supabase.from('ProjectInvoice').select('issue_date, total_amount, total_items, total_services')
      ]);
      
      if(projectsError) console.error("Error fetching ongoing projects:", projectsError);
      else setOngoingProjects(projectsData as Project[]);

      if(recentProjectsError) console.error("Error fetching recent projects:", recentProjectsError);
      else setRecentProjects(recentProjectsData as RecentProject[]);

      if (allProjectsData) setAllProjects(allProjectsData);
      if (allInvoicesData) setAllInvoices(allInvoicesData);

      setStats({ projectCount, itemCount, serviceCount });
      setLoading(false);
    }

    loadData();
  }, [router]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block"><BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem><BreadcrumbPage>Overview</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
          <h1 className="text-2xl font-semibold">
            Welcome, {session?.user?.user_metadata?.full_name}
          </h1>

          <div>
            <h2 className="text-xl font-semibold mb-4">Project Berjalan</h2>
            <div className="grid auto-rows-min gap-4 md:grid-cols-3">
              {ongoingProjects.length > 0 ? (
                ongoingProjects.map(project => (
                  <Link href="/project" key={project.id}>
                    <Card className="hover:bg-muted/80 transition-colors h-full">
                      <CardHeader>
                        <CardTitle className="truncate">{project.project_code}</CardTitle>
                        <CardDescription>{project.client_name}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex justify-between items-center">
                          <Badge variant="secondary">{project.status}</Badge>
                          {project.end_date && (<p className="text-sm text-muted-foreground">Deadline: {format(new Date(project.end_date), "d MMM yyyy")}</p>)}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))
              ) : (
                 <p className="text-muted-foreground col-span-3">Tidak ada project yang sedang berjalan.</p>
              )}
            </div>
          </div>

          <div className="grid gap-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Total Project</CardTitle><Briefcase className="h-4 w-4 text-muted-foreground" /></CardHeader>
                <CardContent><div className="text-2xl font-bold">{stats.projectCount}</div></CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Total Barang</CardTitle><Package className="h-4 w-4 text-muted-foreground" /></CardHeader>
                <CardContent><div className="text-2xl font-bold">{stats.itemCount}</div></CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Total Jasa</CardTitle><Wrench className="h-4 w-4 text-muted-foreground" /></CardHeader>
                <CardContent><div className="text-2xl font-bold">{stats.serviceCount}</div></CardContent>
              </Card>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <Card className="col-span-4">
                <CardHeader>
                  <CardTitle>Overview Project</CardTitle>
                  <CardDescription>Jumlah project yang dibuat per bulan tahun ini.</CardDescription>
                </CardHeader>
                <CardContent className="pl-2">
                  <OverviewChart projects={allProjects} />
                </CardContent>
              </Card>
              <Card className="col-span-3">
                <CardHeader>
                  <CardTitle>Status Project</CardTitle>
                  <CardDescription>Distribusi status project saat ini.</CardDescription>
                </CardHeader>
                <CardContent>
                  <StatusPieChart projects={allProjects} />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Tren Pendapatan</CardTitle>
                <CardDescription>Total nominal invoice per bulan tahun ini.</CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <RevenueAreaChart invoices={allInvoices} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top 5 Klien</CardTitle>
                <CardDescription>Klien dengan jumlah project terbanyak.</CardDescription>
              </CardHeader>
              <CardContent>
                <TopClientsChart projects={allProjects} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Aktivitas Terbaru</CardTitle>
                <CardDescription>5 project terakhir yang dibuat.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project</TableHead>
                      <TableHead>Klien</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentProjects.length > 0 ? recentProjects.map(p => (
                      <TableRow key={p.project_code}>
                        <TableCell className="font-medium">{p.project_code}</TableCell>
                        <TableCell>{p.client_name}</TableCell>
                        <TableCell><Badge variant="outline">{p.status}</Badge></TableCell>
                      </TableRow>
                    )) : (
                      <TableRow><TableCell colSpan={3} className="text-center">Belum ada aktivitas.</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function OverviewChart({ projects }: { projects: any[] }) {
  const currentYear = new Date().getFullYear();
  const monthlyData = Array(12).fill(0).map((_, i) => ({
    name: new Date(0, i).toLocaleString('default', { month: 'short' }),
    total: 0
  }));

  projects.forEach(p => {
    const date = new Date(p.created_at);
    if (date.getFullYear() === currentYear) {
      monthlyData[date.getMonth()].total++;
    }
  });

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={monthlyData}>
        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px' }} />
        <Bar dataKey="total" fill="#0ea5e9" radius={[4, 4, 0, 0]} className="fill-primary" />
      </BarChart>
    </ResponsiveContainer>
  )
}

function StatusPieChart({ projects }: { projects: any[] }) {
  const data = [
    { name: 'Draft', value: projects.filter(p => p.status === 'DRAFT').length, color: '#94a3b8' },
    { name: 'Ongoing', value: projects.filter(p => p.status === 'ONGOING').length, color: '#3b82f6' },
    { name: 'Completed', value: projects.filter(p => p.status === 'COMPLETED').length, color: '#22c55e' },
  ].filter(d => d.value > 0);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ borderRadius: '8px' }} />
        <Legend verticalAlign="bottom" height={36}/>
      </PieChart>
    </ResponsiveContainer>
  )
}

function RevenueAreaChart({ invoices }: { invoices: any[] }) {
  const currentYear = new Date().getFullYear();
  const monthlyData = Array(12).fill(0).map((_, i) => ({
    name: new Date(0, i).toLocaleString('default', { month: 'short' }),
    total: 0
  }));

  invoices.forEach(inv => {
    const date = new Date(inv.issue_date);
    if (date.getFullYear() === currentYear) {
      monthlyData[date.getMonth()].total += Number(inv.total_amount);
    }
  });

  const formatRupiah = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumSignificantDigits: 3 }).format(value);

  return (
    <ResponsiveContainer width="100%" height={350}>
      <AreaChart data={monthlyData}>
        <defs>
          <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `Rp${value/1000000}jt`} />
        <Tooltip formatter={(value: number) => formatRupiah(value)} contentStyle={{ borderRadius: '8px' }} />
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <Area type="monotone" dataKey="total" stroke="#8884d8" fillOpacity={1} fill="url(#colorTotal)" />
      </AreaChart>
    </ResponsiveContainer>
  )
}

function TopClientsChart({ projects }: { projects: any[] }) {
  const clientCounts: Record<string, number> = {};
  projects.forEach(p => {
    clientCounts[p.client_name] = (clientCounts[p.client_name] || 0) + 1;
  });

  const data = Object.entries(clientCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
        <XAxis type="number" hide />
        <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px' }} />
        <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={30} />
      </BarChart>
    </ResponsiveContainer>
  )
}

function DashboardSkeleton() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <Skeleton className="h-4 w-[200px]" />
        </header>
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
          <Skeleton className="h-8 w-[300px]" />
          
          <div>
            <Skeleton className="h-6 w-[150px] mb-4" />
            <div className="grid auto-rows-min gap-4 md:grid-cols-3">
              <Skeleton className="h-[120px] rounded-xl" />
              <Skeleton className="h-[120px] rounded-xl" />
              <Skeleton className="h-[120px] rounded-xl" />
            </div>
          </div>

          <div className="grid gap-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Skeleton className="h-[100px] rounded-xl" />
              <Skeleton className="h-[100px] rounded-xl" />
              <Skeleton className="h-[100px] rounded-xl" />
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <Skeleton className="col-span-4 h-[400px] rounded-xl" />
              <Skeleton className="col-span-3 h-[400px] rounded-xl" />
            </div>

            <Skeleton className="h-[400px] rounded-xl" />

            <Skeleton className="h-[400px] rounded-xl" />

            <Skeleton className="h-[300px] rounded-xl" />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
