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
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, MoreHorizontal, Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

type Invoice = {
  id: number;
  project_id: number;
  invoice_number: string;
  issue_date: string;
  total_amount: number;
  notes: string | null;
  project: {
    client_name: string;
  };
};

type Project = {
  id: number;
  project_code: string;
  client_name: string;
};

export default function InvoicePage() {
  const [data, setData] = React.useState<Invoice[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [open, setOpen] = React.useState(false);
  const [selectedInvoice, setSelectedInvoice] = React.useState<Invoice | null>(null);
  const [detailOpen, setDetailOpen] = React.useState(false);
  const [detailInvoice, setDetailInvoice] = React.useState<Invoice | null>(null);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [searchQuery, setSearchQuery] = React.useState("");
  const itemsPerPage = 10;

  const fetchData = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("ProjectInvoice")
      .select("*, project:Project ( client_name )")
      .order('id', { ascending: true });

    if (error) {
      console.error("Error fetching invoice data:", error);
      alert("Gagal memuat data invoice.");
    } else if (data) {
      setData(data as any as Invoice[]);
    }
    setLoading(false);
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const handleEdit = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setOpen(true);
  };

  const handleAddNew = () => {
    setSelectedInvoice(null);
    setOpen(true);
  };

  const handleViewDetail = (invoice: Invoice) => {
    setDetailInvoice(invoice);
    setDetailOpen(true);
  };
  
  const handleDelete = async (id: number) => {
    if(!confirm("Apakah Anda yakin ingin menghapus invoice ini?")) return;

    const { error } = await supabase.from("ProjectInvoice").delete().eq("id", id);
    
    if(error) {
       alert("Gagal menghapus invoice: " + error.message);
    } else {
       alert("Invoice berhasil dihapus.");
       fetchData();
    }
  }

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(angka);
  };

  const filteredData = React.useMemo(() => {
    if (!searchQuery) return data;
    const lowerCaseQuery = searchQuery.toLowerCase();
    return data.filter(
      (invoice) =>
        invoice.invoice_number.toLowerCase().includes(lowerCaseQuery) ||
        invoice.project.client_name.toLowerCase().includes(lowerCaseQuery)
    );
  }, [data, searchQuery]);

  const paginatedData = React.useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block"><BreadcrumbLink href="/invoice">Invoice</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem><BreadcrumbPage>Overview</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold md:text-2xl">Manajemen Invoice</h1>
            <Button size="sm" onClick={handleAddNew}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Buat Invoice Baru
            </Button>
          </div>

          <div className="w-full">
            <Input
              placeholder="Cari nomor invoice atau nama klien..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <Card>
            <CardHeader><CardTitle>Daftar Invoice</CardTitle><CardDescription>Kelola dan lacak semua invoice Anda.</CardDescription></CardHeader>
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
                      <TableHead>Nomor Invoice</TableHead>
                      <TableHead>Nama Klien</TableHead>
                      <TableHead>Tanggal Terbit</TableHead>
                      <TableHead className="text-right">Jumlah Total</TableHead>
                      <TableHead><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedData.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell className="font-medium">{invoice.invoice_number}</TableCell>
                        <TableCell>{invoice.project.client_name}</TableCell>
                        <TableCell>{new Date(invoice.issue_date).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">{formatRupiah(invoice.total_amount)}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button aria-haspopup="true" size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleViewDetail(invoice)}>Detail</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEdit(invoice)}>Edit</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(invoice.id)}>Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              {!loading && filteredData.length > itemsPerPage && (
                <div className="flex items-center justify-between px-2 py-4">
                  <div className="text-sm text-muted-foreground">
                    Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredData.length)} dari {filteredData.length} data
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

      <InvoiceFormDialog open={open} setOpen={setOpen} invoice={selectedInvoice} onFinished={fetchData} />
      <InvoiceDetailDialog open={detailOpen} setOpen={setDetailOpen} invoice={detailInvoice} formatRupiah={formatRupiah} />
    </SidebarProvider>
  );
}

function InvoiceFormDialog({ open, setOpen, invoice, onFinished }: { open: boolean; setOpen: (open: boolean) => void; invoice: Invoice | null; onFinished: () => void; }) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [formData, setFormData] = React.useState({
    project_id: "",
    invoice_number: "",
    issue_date: "",
    total_amount: "",
    notes: ""
  });

  React.useEffect(() => {
    async function fetchProjects() {
        const { data: allProjects, error: projectError } = await supabase
          .from("Project")
          .select("id, project_code, client_name, status")
          .eq("status", "COMPLETED");
        
        if (projectError) {
          console.error("Failed to fetch projects:", projectError);
          return;
        }

        const { data: invoicedProjects, error: invoiceError } = await supabase.from("ProjectInvoice").select("project_id");
        if (invoiceError) {
          console.error("Failed to fetch invoiced projects:", invoiceError);
          return;
        }

        const invoicedProjectIds = new Set(invoicedProjects.map(p => p.project_id));
        const availableProjects = allProjects.filter(p => !invoicedProjectIds.has(p.id));
        
        setProjects(availableProjects);
    }
    if (open) {
      fetchProjects();
    }
  }, [open]);

  React.useEffect(() => {
    if (invoice) {
      const isProjectInList = projects.some(p => p.id === invoice.project_id);
      if (!isProjectInList) {
        supabase.from("Project").select("id, project_code, client_name").eq("id", invoice.project_id).single().then(({data}) => {
          if (data) setProjects(prev => [...prev, data]);
        });
      }
      setFormData({
        project_id: invoice.project_id.toString(),
        invoice_number: invoice.invoice_number,
        issue_date: new Date(invoice.issue_date).toISOString().split('T')[0],
        total_amount: invoice.total_amount.toString(),
        notes: (invoice as any).notes || "",
      });
    } else {
      const invoiceNumber = `INV-${Date.now()}`;
      setFormData({ 
        project_id: "", 
        invoice_number: invoiceNumber, 
        issue_date: new Date().toISOString().split('T')[0],
        total_amount: "", 
        notes: "" 
      });
    }
  }, [invoice, open, projects]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({...prev, [id]: value }));
  };

  const handleProjectChange = async (value: string) => {
    setFormData(prev => ({ ...prev, project_id: value }));
    
    if (value) {
      const projectId = parseInt(value);
      
      const { data: items } = await supabase
        .from('ProjectItem')
        .select('subtotal')
        .eq('project_id', projectId);
      
      const { data: services } = await supabase
        .from('ProjectService')
        .select('subtotal')
        .eq('project_id', projectId);
      
      const totalItems = items?.reduce((sum, item) => sum + Number(item.subtotal), 0) || 0;
      const totalServices = services?.reduce((sum, srv) => sum + Number(srv.subtotal), 0) || 0;
      const totalAmount = totalItems + totalServices;
      
      setFormData(prev => ({
        ...prev,
        total_amount: totalAmount.toString()
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!formData.project_id) {
        alert("Please select a project.");
        setIsSubmitting(false);
        return;
    }

    const projectId = parseInt(formData.project_id);
    
    const { data: items } = await supabase
      .from('ProjectItem')
      .select('subtotal')
      .eq('project_id', projectId);
    
    const { data: services } = await supabase
      .from('ProjectService')
      .select('subtotal')
      .eq('project_id', projectId);
    
    const totalItems = items?.reduce((sum, item) => sum + Number(item.subtotal), 0) || 0;
    const totalServices = services?.reduce((sum, srv) => sum + Number(srv.subtotal), 0) || 0;

    const dataToSubmit = {
      project_id: projectId,
      invoice_number: formData.invoice_number,
      issue_date: formData.issue_date,
      total_items: totalItems,
      total_services: totalServices,
      total_amount: parseFloat(formData.total_amount),
      notes: formData.notes,
    };

    let error;
    if (invoice) {
      const { error: updateError } = await supabase.from("ProjectInvoice").update(dataToSubmit).eq("id", invoice.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase.from("ProjectInvoice").insert([dataToSubmit]);
      error = insertError;
    }

    if (error) {
      alert("Gagal menyimpan data invoice: " + error.message);
    }
    else {
      alert(`Invoice berhasil ${invoice ? 'diperbarui' : 'dibuat'}!`);
      onFinished();
      setOpen(false);
    }
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{invoice ? "Edit Invoice" : "Buat Invoice Baru"}</DialogTitle>
          <DialogDescription>{invoice ? "Lakukan perubahan pada detail invoice." : "Isi detail untuk membuat invoice baru."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="project_id">Project</Label>
              <Select onValueChange={handleProjectChange} value={formData.project_id} disabled={!!invoice}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Project" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.project_code} - {p.client_name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="invoice_number">Nomor Invoice</Label>
                <Input id="invoice_number" value={formData.invoice_number} onChange={handleChange} required disabled />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="issue_date">Tanggal Terbit</Label>
                <Input id="issue_date" type="date" value={formData.issue_date} onChange={handleChange} required />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="total_amount">Jumlah Total</Label>
              <Input id="total_amount" type="number" placeholder="Otomatis dihitung dari project" value={formData.total_amount} onChange={handleChange} required readOnly className="bg-muted" />
            </div>
            
            <div className="grid gap-2">
               <Label htmlFor="notes">Catatan</Label>
               <Input id="notes" value={formData.notes} onChange={handleChange} placeholder="Tambahkan catatan jika ada..." />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Menyimpan...</> : (invoice ? "Simpan Perubahan" : "Buat Invoice")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function InvoiceDetailDialog({ open, setOpen, invoice, formatRupiah }: { 
  open: boolean; 
  setOpen: (open: boolean) => void; 
  invoice: Invoice | null;
  formatRupiah: (angka: number) => string;
}) {
  const [projectData, setProjectData] = React.useState<any>(null);
  const [items, setItems] = React.useState<any[]>([]);
  const [services, setServices] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (invoice && open) {
      fetchInvoiceDetails();
    }
  }, [invoice, open]);

  const fetchInvoiceDetails = async () => {
    if (!invoice) return;
    
    setLoading(true);
    
    const { data: project } = await supabase.from('Project').select('*').eq('id', invoice.project_id).single();
    const { data: projectItems } = await supabase.from('ProjectItem').select('*').eq('project_id', invoice.project_id);
    const { data: projectServices } = await supabase.from('ProjectService').select('*').eq('project_id', invoice.project_id);
    
    setProjectData(project);
    setItems(projectItems || []);
    setServices(projectServices || []);
    setLoading(false);
  };

  if (!invoice) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detail Invoice - {invoice.invoice_number}</DialogTitle>
          <DialogDescription>Informasi lengkap invoice termasuk project, barang, dan jasa</DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="space-y-6">
            <Skeleton className="h-[200px] w-full rounded-xl" />
            <Skeleton className="h-[150px] w-full rounded-xl" />
            <Skeleton className="h-[200px] w-full rounded-xl" />
          </div>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Informasi Invoice</CardTitle></CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4">
                <div><Label className="text-muted-foreground">Nomor Invoice</Label><p className="font-medium">{invoice.invoice_number}</p></div>
                <div><Label className="text-muted-foreground">Tanggal Terbit</Label><p className="font-medium">{new Date(invoice.issue_date).toLocaleDateString('id-ID')}</p></div>
                <div><Label className="text-muted-foreground">Nama Klien</Label><p className="font-medium">{invoice.project.client_name}</p></div>
                <div><Label className="text-muted-foreground">Total Amount</Label><p className="font-medium text-lg text-primary">{formatRupiah(invoice.total_amount)}</p></div>
                {invoice.notes && (
                  <div className="md:col-span-2">
                    <Label className="text-muted-foreground">Catatan</Label>
                    <p className="font-medium mt-1 p-2 bg-muted rounded-md text-sm">{invoice.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {projectData && (
              <Card>
                <CardHeader><CardTitle>Informasi Project</CardTitle></CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-4">
                  <div><Label className="text-muted-foreground">Kode Project</Label><p className="font-medium">{projectData.project_code}</p></div>
                  <div><Label className="text-muted-foreground">Status</Label><p className="font-medium">{projectData.status}</p></div>
                  <div className="md:col-span-2"><Label className="text-muted-foreground">Alamat Klien</Label><p className="font-medium">{projectData.client_address || '-'}</p></div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader><CardTitle>Barang yang Digunakan</CardTitle><CardDescription>Daftar barang dalam project ini</CardDescription></CardHeader>
              <CardContent>
                {items.length > 0 ? (
                  <Table>
                    <TableHeader><TableRow><TableHead>Nama Barang</TableHead><TableHead>Unit</TableHead><TableHead className="text-right">Qty</TableHead><TableHead className="text-right">Harga Satuan</TableHead><TableHead className="text-right">Subtotal</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {items.map((item, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-medium">{item.item_name}</TableCell>
                          <TableCell>{item.unit}</TableCell>
                          <TableCell className="text-right">{item.quantity}</TableCell>
                          <TableCell className="text-right">{formatRupiah(Number(item.unit_price))}</TableCell>
                          <TableCell className="text-right font-medium">{formatRupiah(Number(item.subtotal))}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-muted/50">
                        <TableCell colSpan={4} className="font-bold text-right">Total Barang:</TableCell>
                        <TableCell className="text-right font-bold">{formatRupiah(items.reduce((sum, item) => sum + Number(item.subtotal), 0))}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                ) : (<p className="text-muted-foreground text-center py-4">Tidak ada barang</p>)}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Jasa yang Digunakan</CardTitle><CardDescription>Daftar jasa dalam project ini</CardDescription></CardHeader>
              <CardContent>
                {services.length > 0 ? (
                  <Table>
                    <TableHeader><TableRow><TableHead>Nama Jasa</TableHead><TableHead className="text-right">Qty</TableHead><TableHead className="text-right">Harga Satuan</TableHead><TableHead className="text-right">Subtotal</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {services.map((service, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-medium">{service.service_name}</TableCell>
                          <TableCell className="text-right">{service.quantity}</TableCell>
                          <TableCell className="text-right">{formatRupiah(Number(service.unit_price))}</TableCell>
                          <TableCell className="text-right font-medium">{formatRupiah(Number(service.subtotal))}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-muted/50">
                        <TableCell colSpan={3} className="font-bold text-right">Total Jasa:</TableCell>
                        <TableCell className="text-right font-bold">{formatRupiah(services.reduce((sum, srv) => sum + Number(srv.subtotal), 0))}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                ) : (<p className="text-muted-foreground text-center py-4">Tidak ada jasa</p>)}
              </CardContent>
            </Card>

            <Card className="border-2 border-primary">
              <CardContent className="pt-6">
                <div className="flex justify-between items-center">
                  <div><p className="text-sm text-muted-foreground">Total Keseluruhan</p><p className="text-2xl font-bold text-primary">{formatRupiah(invoice.total_amount)}</p></div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Total Barang</p><p className="font-medium">{formatRupiah(items.reduce((sum, item) => sum + Number(item.subtotal), 0))}</p>
                    <p className="text-sm text-muted-foreground mt-2">Total Jasa</p><p className="font-medium">{formatRupiah(services.reduce((sum, srv) => sum + Number(srv.subtotal), 0))}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Tutup</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
