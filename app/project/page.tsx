"use client";

import * as React from "react";
import { supabase } from "@/lib/supabaseClient";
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
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {   Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogTrigger, } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge, badgeVariants } from "@/components/ui/badge";
import { MoreHorizontal, PlusCircle, Trash2, Calendar as CalendarIcon, Loader2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { VariantProps } from "class-variance-authority";
import { Skeleton } from "@/components/ui/skeleton";

type ItemCatalog = { id: number; item_name: string; item_description: string | null; default_price: number; };
type ServiceCatalog = { id: number; service_name: string; service_description: string | null; default_price: number; };

type ProjectItem = { id?: number; project_id?: number; item_catalog_id: number; item_name: string; unit: string; quantity: number; unit_price: number; };
type ProjectService = { id?: number; project_id?: number; service_catalog_id: number; service_name: string; quantity: number; unit_price: number; };
type ProjectStatus = "DRAFT" | "ONGOING" | "COMPLETED";

type Project = {
  id?: number;
  project_code: string;
  client_name: string;
  client_address: string | null;
  start_date?: Date;
  end_date?: Date;
  status: ProjectStatus;
  items: ProjectItem[];
  services: ProjectService[];
};

const projectStatuses: ProjectStatus[] = ["DRAFT", "ONGOING", "COMPLETED"];
const formatRupiah = (angka: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(angka);

export default function ProjectPage() {
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const [selectedProject, setSelectedProject] = React.useState<Project | null>(null);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const itemsPerPage = 10;

  const filteredProjects = React.useMemo(() => {
    return projects.filter(project => {
      const matchesSearch = 
        project.project_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.client_name.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === "ALL" || project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, searchQuery, statusFilter]);

  const paginatedProjects = React.useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredProjects.slice(startIndex, endIndex);
  }, [filteredProjects, currentPage]);

  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);

  const fetchProjects = async () => {
    setLoading(true);
    const { data: projectsData, error } = await supabase.from('Project').select(`*, items:ProjectItem(*), services:ProjectService(*)`).order('id', { ascending: false });
    if (error) {
      alert("Error fetching projects: " + error.message);
    } else {
      setProjects(projectsData as Project[]);
    }
    setLoading(false);
  };

  React.useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateNew = () => {
    setSelectedProject(null);
    setIsSheetOpen(true);
  };

  const handleEdit = (project: Project) => {
    setSelectedProject(project);
    setIsSheetOpen(true);
  };
  
  const handleDelete = async (projectId: number | undefined) => {
    if(!projectId || !confirm("Apakah Anda yakin ingin menghapus project ini? Ini akan menghapus semua item, jasa, dan invoice terkait.")) return;
    
    const { error } = await supabase.from('Project').delete().eq('id', projectId);
    if(error) {
      alert("Gagal menghapus project: " + error.message);
    } else {
      alert("Project berhasil dihapus.");
      fetchProjects();
    }
  }

  const handleStatusUpdate = async (projectId: number, newStatus: ProjectStatus) => {
    const { error } = await supabase.from('Project').update({ status: newStatus }).eq('id', projectId);
    if (error) {
      alert(`Gagal memperbarui status: ${error.message}`);
    } else {
      fetchProjects();
    }
  };
  
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <Breadcrumb><BreadcrumbList>
            <BreadcrumbItem className="hidden md:block"><BreadcrumbLink href="/project">Project</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator className="hidden md:block" />
            <BreadcrumbItem><BreadcrumbPage>Overview</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList></Breadcrumb>
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold md:text-2xl">Manajemen Project</h1>
            <Button size="sm" onClick={handleCreateNew}><PlusCircle className="mr-2 h-4 w-4" />Buat Project Baru</Button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Input 
                placeholder="Cari project code atau nama klien..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Semua Status</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="ONGOING">Ongoing</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardHeader><CardTitle>Daftar Project</CardTitle><CardDescription>Kelola semua project yang sedang berjalan atau sudah selesai.</CardDescription></CardHeader>
            <CardContent>
              {loading ? (
                 <div className="flex flex-col space-y-3">
                   <Skeleton className="h-12 w-full" />
                   <Skeleton className="h-12 w-full" />
                   <Skeleton className="h-12 w-full" />
                   <Skeleton className="h-12 w-full" />
                   <Skeleton className="h-12 w-full" />
                 </div>
              ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[15%]">Kode Project</TableHead>
                    <TableHead className="w-[15%]">Perusahaan</TableHead>
                    <TableHead className="w-[20%]">Alamat</TableHead>
                    <TableHead className="w-[15%]">Deadline</TableHead>
                    <TableHead className="w-[20%] text-right">Total Biaya</TableHead>
                    <TableHead className="w-[10%]">Status</TableHead>
                    <TableHead className="w-[5%]"><span className="sr-only">Actions</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedProjects.map((project) => {
                    const totalBiaya = (project.items || []).reduce((sum, item) => sum + (item.unit_price * item.quantity), 0) + (project.services || []).reduce((sum, srv) => sum + (srv.unit_price * srv.quantity), 0);
                    return (
                      <TableRow key={project.id}>
                        <TableCell className="font-medium">{project.project_code}</TableCell>
                        <TableCell>{project.client_name}</TableCell>
                        <TableCell className="truncate">{project.client_address || '-'}</TableCell>
                        <TableCell>{project.end_date ? format(new Date(project.end_date), "PPP") : "-"}</TableCell>
                        <TableCell className="text-right">{formatRupiah(totalBiaya)}</TableCell>
                        <TableCell>
                          <StatusDropdown project={project} onStatusUpdate={handleStatusUpdate} />
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button aria-haspopup="true" size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /><span className="sr-only">Toggle menu</span></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleEdit(project)}>Edit</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(project.id)}>Hapus</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              )}
              {!loading && filteredProjects.length > itemsPerPage && (
                <div className="flex items-center justify-between px-2 py-4">
                  <div className="text-sm text-muted-foreground">
                    Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredProjects.length)} dari {filteredProjects.length} data
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</Button>
                    <div className="text-sm">Halaman {currentPage} dari {totalPages}</div>
                    <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </SidebarInset>

      <ProjectDetailSheet 
      isOpen={isSheetOpen} setIsOpen={setIsSheetOpen} projectData={selectedProject} onFinished={fetchProjects} />
    </SidebarProvider>
  );
}

const getStatusVariant = (status: ProjectStatus): VariantProps<typeof badgeVariants>["variant"] => {
  switch (status) {
    case "DRAFT": return "secondary";
    case "ONGOING": return "default";
    case "COMPLETED": return "outline";
    default: return "secondary";
  }
};

function StatusDropdown({ project, onStatusUpdate }: { project: Project; onStatusUpdate: (projectId: number, newStatus: ProjectStatus) => Promise<void>; }) {
  const [isUpdating, setIsUpdating] = React.useState(false);

  const handleSelect = async (newStatus: ProjectStatus) => {
    if (newStatus === project.status || !project.id) return;
    setIsUpdating(true);
    await onStatusUpdate(project.id, newStatus);
    setIsUpdating(false);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="p-0 h-auto" disabled={isUpdating}>
          {isUpdating 
            ? <Loader2 className="h-4 w-4 animate-spin" />
            : <Badge variant={getStatusVariant(project.status)}>{project.status}</Badge>
          }
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Ubah Status</DropdownMenuLabel>
        {projectStatuses.map((status) => (
          <DropdownMenuItem
            key={status}
            disabled={project.status === status || isUpdating}
            onSelect={() => handleSelect(status)}
            className="cursor-pointer"
          >
            {status}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ProjectDetailSheet({ isOpen, setIsOpen, projectData, onFinished }: { isOpen: boolean, setIsOpen: (open: boolean) => void, projectData: Project | null, onFinished: () => void }) {
  const [project, setProject] = React.useState<Project>(createEmptyProject());
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  
  const [itemCatalog, setItemCatalog] = React.useState<ItemCatalog[]>([]);
  const [serviceCatalog, setServiceCatalog] = React.useState<ServiceCatalog[]>([]);

  React.useEffect(() => {
    if (isOpen) {
      const fetchCatalogs = async () => {
        const { data: items, error: itemsError } = await supabase.from('ItemCatalog').select('*');
        if(items) setItemCatalog(items);
        const { data: services, error: servicesError } = await supabase.from('ServiceCatalog').select('*');
        if(services) setServiceCatalog(services);
      };
      fetchCatalogs();
    }
    
    if (projectData) {
      setProject(JSON.parse(JSON.stringify(projectData))); 
    } else {
      setProject(createEmptyProject());
    }
  }, [projectData, isOpen]);
  
  function createEmptyProject(): Project {
    return { project_code: `PROJ-${Date.now()}`, client_name: "", client_address: "", status: "DRAFT", items: [], services: [] };
  }
  
  const handleSaveProject = async () => {
    setIsSubmitting(true);
    let savedProject: Project | null = null;

    if (project.id) { 
      const { id, items, services, ...projectDetails } = project;
      const { data, error } = await supabase.from('Project').update(projectDetails).eq('id', id).select().single();
      if (error) {
        alert("Error updating project: " + error.message);
        setIsSubmitting(false);
        return;
      }
      savedProject = data as Project;
    } else { 
      const { items, services, ...projectDetails } = project;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("Anda harus login untuk membuat project.");
        setIsSubmitting(false);
        return;
      }
      
      const { data: existingUser } = await supabase.from('users').select('id').eq('id', user.id).single();
      if (!existingUser) {
        const { error: userError } = await supabase.from('users').insert({
          id: user.id,
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          email: user.email!,
          role: 'admin'
        });
        if (userError) {
          alert("Error creating user record: " + userError.message);
          setIsSubmitting(false);
          return;
        }
      }
      
      const dataToInsert = { ...projectDetails, created_by: user.id };
      const { data, error } = await supabase.from('Project').insert(dataToInsert).select().single();
      if (error) {
        alert("Error creating project: " + error.message);
        setIsSubmitting(false);
        return;
      }
      savedProject = data as Project;
    }

    if (!savedProject?.id) {
      alert("Gagal mendapatkan ID project setelah menyimpan.");
      setIsSubmitting(false);
      return;
    }

    const { data: existingItems } = await supabase.from('ProjectItem').select('id').eq('project_id', savedProject.id);
    const existingItemIds = existingItems?.map(i => i.id) || [];
    const currentItemIds = project.items.map(i => i.id).filter(Boolean);
    const itemsToDelete = existingItemIds.filter(id => !currentItemIds.includes(id));

    if (itemsToDelete.length > 0) {
      const { error: deleteError } = await supabase.from('ProjectItem').delete().in('id', itemsToDelete);
      if (deleteError) {
        alert("Error deleting old items: " + deleteError.message);
        setIsSubmitting(false);
        return;
      }
    }

    const newItems = project.items.filter(item => !item.id).map(item => ({
      project_id: savedProject!.id,
      item_catalog_id: item.item_catalog_id,
      item_name: item.item_name,
      unit: item.unit,
      quantity: item.quantity,
      unit_price: item.unit_price,
      subtotal: item.unit_price * item.quantity
    }));

    const existingItemsToUpdate = project.items.filter(item => item.id).map(item => ({
      id: item.id,
      project_id: savedProject!.id,
      item_catalog_id: item.item_catalog_id,
      item_name: item.item_name,
      unit: item.unit,
      quantity: item.quantity,
      unit_price: item.unit_price,
      subtotal: item.unit_price * item.quantity
    }));

    if (newItems.length > 0) {
      const { error: insertError } = await supabase.from('ProjectItem').insert(newItems);
      if (insertError) {
        alert("Error inserting new items: " + insertError.message);
        setIsSubmitting(false);
        return;
      }
    }

    if (existingItemsToUpdate.length > 0) {
      const { error: updateError } = await supabase.from('ProjectItem').upsert(existingItemsToUpdate);
      if (updateError) {
        alert("Error updating items: " + updateError.message);
        setIsSubmitting(false);
        return;
      }
    }

    const { data: existingServices } = await supabase.from('ProjectService').select('id').eq('project_id', savedProject.id);
    const existingServiceIds = existingServices?.map(s => s.id) || [];
    const currentServiceIds = project.services.map(s => s.id).filter(Boolean);
    const servicesToDelete = existingServiceIds.filter(id => !currentServiceIds.includes(id));

    if (servicesToDelete.length > 0) {
      const { error: deleteError } = await supabase.from('ProjectService').delete().in('id', servicesToDelete);
      if (deleteError) {
        alert("Error deleting old services: " + deleteError.message);
        setIsSubmitting(false);
        return;
      }
    }

    const newServices = project.services.filter(srv => !srv.id).map(srv => ({
      project_id: savedProject!.id,
      service_catalog_id: srv.service_catalog_id,
      service_name: srv.service_name,
      quantity: srv.quantity,
      unit_price: srv.unit_price,
      subtotal: srv.unit_price * srv.quantity
    }));

    const existingServicesToUpdate = project.services.filter(srv => srv.id).map(srv => ({
      id: srv.id,
      project_id: savedProject!.id,
      service_catalog_id: srv.service_catalog_id,
      service_name: srv.service_name,
      quantity: srv.quantity,
      unit_price: srv.unit_price,
      subtotal: srv.unit_price * srv.quantity
    }));

    if (newServices.length > 0) {
      const { error: insertError } = await supabase.from('ProjectService').insert(newServices);
      if (insertError) {
        alert("Error inserting new services: " + insertError.message);
        setIsSubmitting(false);
        return;
      }
    }

    if (existingServicesToUpdate.length > 0) {
      const { error: updateError } = await supabase.from('ProjectService').upsert(existingServicesToUpdate);
      if (updateError) {
        alert("Error updating services: " + updateError.message);
        setIsSubmitting(false);
        return;
      }
    }

    alert("Project berhasil disimpan!");
    setIsOpen(false);
    onFinished();
    setIsSubmitting(false);
  }

  const handleFieldChange = (field: keyof Project, value: any) => setProject(prev => ({ ...prev, [field]: value }));
  const handleItemChange = (itemId: number, field: 'quantity' | 'unit_price', value: number) => setProject(prev => ({ ...prev, items: prev.items.map(item => item.item_catalog_id === itemId ? { ...item, [field]: value } : item) }));
  const handleRemoveItem = (itemCatalogId: number) => setProject(prev => ({ ...prev, items: prev.items.filter(item => item.item_catalog_id !== itemCatalogId)}));
  const handleRemoveService = (serviceCatalogId: number) => setProject(prev => ({ ...prev, services: prev.services.filter(srv => srv.service_catalog_id !== serviceCatalogId)}));
  
  const handleAddFromCatalog = (type: 'item' | 'service', catalogId: string) => {
    if (type === 'item') {
      const itemToAdd = itemCatalog.find(i => i.id === parseInt(catalogId));
      if (itemToAdd && !project.items.find(i => i.item_catalog_id === itemToAdd.id)) {
        const newItem: ProjectItem = { item_catalog_id: itemToAdd.id, item_name: itemToAdd.item_name, unit: 'pcs', unit_price: itemToAdd.default_price, quantity: 1 };
        setProject(prev => ({...prev, items: [...prev.items, newItem]}));
      }
    } else {
      const serviceToAdd = serviceCatalog.find(s => s.id === parseInt(catalogId));
      if (serviceToAdd && !project.services.find(s => s.service_catalog_id === serviceToAdd.id)) {
        const newService: ProjectService = { service_catalog_id: serviceToAdd.id, service_name: serviceToAdd.service_name, unit_price: serviceToAdd.default_price, quantity: 1 };
        setProject(prev => ({...prev, services: [...prev.services, newService]}));
      }
    }
  }

  const totalBiaya = React.useMemo(() => {
    const totalItems = project.items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
    const totalServices = project.services.reduce((sum, srv) => sum + srv.unit_price * srv.quantity, 0);
    return totalItems + totalServices;
  }, [project.items, project.services]);

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="sm:max-w-full w-full lg:w-3/4 xl:w-1/2 p-0">
          <SheetHeader className="p-6 border-b"><SheetTitle>{projectData ? "Edit Project" : "Buat Project Baru"}</SheetTitle><SheetDescription>Isi semua detail yang diperlukan untuk project.</SheetDescription></SheetHeader>
          <div className="overflow-y-auto h-[calc(100vh-140px)] p-6">
            <div className="grid gap-6">
              <Card><CardHeader><CardTitle>Detail Project</CardTitle></CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Kode Project</Label><Input value={project.project_code} disabled /></div>
                  <div className="space-y-2"><Label>Perusahaan</Label><Input value={project.client_name} onChange={e => handleFieldChange('client_name', e.target.value)} required/></div>
                  <div className="space-y-2"><Label>Alamat</Label><Textarea value={project.client_address || ''} onChange={e => handleFieldChange('client_address', e.target.value)} /></div>
                  <div className="space-y-2"><Label>Status Project</Label><Select value={project.status} onValueChange={(val: ProjectStatus) => handleFieldChange('status', val)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{projectStatuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                  <div className="space-y-2"><Label>Tanggal Mulai</Label><DatePicker date={project.start_date} setDate={(d) => handleFieldChange('start_date', d)} /></div>
                  <div className="space-y-2"><Label>Deadline</Label><DatePicker date={project.end_date} setDate={(d) => handleFieldChange('end_date', d)} /></div>
                </CardContent>
              </Card>

              <Card><CardHeader><CardTitle>Barang</CardTitle><CardDescription>Barang yang digunakan dalam project.</CardDescription></CardHeader>
                <CardContent><Table>
                  <TableHeader><TableRow><TableHead>Nama</TableHead><TableHead className="w-[100px]">Qty</TableHead><TableHead className="w-[180px]">Harga/Item</TableHead><TableHead className="text-right">Subtotal</TableHead><TableHead className="w-[50px]"></TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(project.items || []).map(item => (
                    <TableRow key={item.item_catalog_id}>
                      <TableCell>{item.item_name}</TableCell>
                      <TableCell><Input type="number" value={item.quantity} onChange={e => handleItemChange(item.item_catalog_id, 'quantity', parseInt(e.target.value) || 0)} className="w-full" /></TableCell>
                      <TableCell><Input type="number" value={item.unit_price} onChange={e => handleItemChange(item.item_catalog_id, 'unit_price', parseFloat(e.target.value) || 0)} className="w-full" /></TableCell>
                      <TableCell className="text-right">{formatRupiah(item.unit_price * item.quantity)}</TableCell>
                      <TableCell><Button variant="ghost" size="icon" onClick={() => handleRemoveItem(item.item_catalog_id)}><Trash2 className="h-4 w-4 text-red-500" /></Button></TableCell>
                    </TableRow>
                  ))}</TableBody>
                </Table></CardContent>
                <CardFooter>
                  <AddFromCatalogDialog triggerText="Tambah Barang" catalog={itemCatalog} onAdd={(id) => handleAddFromCatalog('item', id)} />
                </CardFooter>
              </Card>
              
              <Card><CardHeader><CardTitle>Jasa</CardTitle><CardDescription>Jasa yang digunakan dalam project.</CardDescription></CardHeader>
                <CardContent><Table>
                   <TableHeader><TableRow><TableHead>Nama</TableHead><TableHead className="text-right w-[180px]">Harga</TableHead><TableHead className="w-[50px]"></TableHead></TableRow></TableHeader>
                   <TableBody>
                    {(project.services || []).map(srv => (
                    <TableRow key={srv.service_catalog_id}>
                      <TableCell>{srv.service_name}</TableCell>
                      <TableCell className="text-right">{formatRupiah(srv.unit_price)}</TableCell>
                      <TableCell><Button variant="ghost" size="icon" onClick={() => handleRemoveService(srv.service_catalog_id)}><Trash2 className="h-4 w-4 text-red-500" /></Button></TableCell>
                    </TableRow>
                  ))}</TableBody>
                </Table></CardContent>
                <CardFooter>
                  <AddFromCatalogDialog triggerText="Tambah Jasa" catalog={serviceCatalog} onAdd={(id) => handleAddFromCatalog('service', id)} />
                </CardFooter>
              </Card>
            </div>
          </div>
          <SheetFooter className="p-6 border-t bg-background flex flex-row items-center justify-between">
            <div className="text-lg font-bold">Total Biaya: <span className="text-primary">{formatRupiah(totalBiaya)}</span></div>
            <div className="flex gap-2">
              <Button onClick={handleSaveProject} disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Menyimpan...</> : "Simpan Project"}
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      </>
  );
}

function DatePicker({ date, setDate }: { date?: Date, setDate: (d?: Date) => void }) {
  const handleSelect = (d: Date | undefined) => {
    setDate(d);
  };
  return (
    <Popover>
      <PopoverTrigger asChild><Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}>
        <CalendarIcon className="mr-2 h-4 w-4" />{date ? format(date, "PPP") : <span>Pilih tanggal</span>}</Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={date} onSelect={handleSelect} initialFocus /></PopoverContent>
    </Popover>
  );
}

function AddFromCatalogDialog({ triggerText, catalog, onAdd }: { triggerText: string, catalog: (ItemCatalog | ServiceCatalog)[], onAdd: (id: string) => void }) {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild><Button variant="outline"><PlusCircle className="mr-2 h-4 w-4" />{triggerText}</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Pilih dari Katalog</DialogTitle></DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Nama</TableHead><TableHead className="text-right">Harga</TableHead><TableHead></TableHead></TableRow></TableHeader>
            <TableBody>
              {catalog.map(c => (
                <TableRow key={c.id}>
                  <TableCell>{'item_name' in c ? c.item_name : c.service_name}</TableCell>
                  <TableCell className="text-right">{formatRupiah(c.default_price)}</TableCell>
                  <TableCell><Button size="sm" onClick={() => { onAdd(c.id.toString()); setIsOpen(false); }}>Tambah</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  )
}