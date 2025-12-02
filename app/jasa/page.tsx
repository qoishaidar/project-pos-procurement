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
  CardDescription,
  CardHeader,
  CardTitle,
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
import { Textarea } from "@/components/ui/textarea";
import { MoreHorizontal, PlusCircle, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Jasa = {
  id: number;
  service_name: string;
  service_description: string | null;
  default_price: number;
};

export default function JasaPage() {
  const [data, setData] = React.useState<Jasa[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [open, setOpen] = React.useState(false);
  const [selectedJasa, setSelectedJasa] = React.useState<Jasa | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 10;

  const fetchData = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("ServiceCatalog").select("*").order('id', { ascending: true });
    if (error) {
      console.error("Error fetching data:", error);
      alert("Gagal memuat data jasa.");
    } else {
      setData(data as Jasa[]);
    }
    setLoading(false);
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const handleEdit = (jasa: Jasa) => {
    setSelectedJasa(jasa);
    setOpen(true);
  };

  const handleAddNew = () => {
    setSelectedJasa(null);
    setOpen(true);
  };
  
  const handleDelete = async (id: number) => {
    if(!confirm("Apakah Anda yakin ingin menghapus jasa ini?")) return;

    const { data: usage, error: usageError } = await supabase
      .from("ProjectService")
      .select("id")
      .eq("service_catalog_id", id)
      .limit(1);

    if (usageError) {
      alert("Gagal memeriksa penggunaan jasa: " + usageError.message);
      return;
    }

    if (usage && usage.length > 0) {
      alert("Gagal menghapus: Jasa ini sedang digunakan di salah satu project. Hapus dari project terlebih dahulu.");
      return;
    }
    
    const { error: deleteError } = await supabase.from("ServiceCatalog").delete().eq("id", id);
    if(deleteError) {
       alert("Gagal menghapus jasa: " + deleteError.message);
    } else {
       alert("Jasa berhasil dihapus.");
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
      (jasa) =>
        jasa.service_name.toLowerCase().includes(lowerCaseQuery) ||
        jasa.service_description?.toLowerCase().includes(lowerCaseQuery)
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
              <BreadcrumbItem className="hidden md:block"><BreadcrumbLink href="/jasa">Jasa</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem><BreadcrumbPage>Overview</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center">
            <h1 className="text-lg font-semibold md:text-2xl">Manajemen Jasa</h1>
            <Button className="ml-auto" size="sm" onClick={handleAddNew}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Tambah Jasa
            </Button>
          </div>

          <div className="w-full">
            <Input
              placeholder="Cari jasa berdasarkan nama atau deskripsi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <Card>
            <CardHeader><CardTitle>Daftar Jasa</CardTitle><CardDescription>Kelola daftar jasa yang ditawarkan.</CardDescription></CardHeader>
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
                      <TableHead>Nama Jasa</TableHead>
                      <TableHead>Deskripsi</TableHead>
                      <TableHead className="text-right">Harga</TableHead>
                      <TableHead><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedData.map((jasa) => (
                      <TableRow key={jasa.id}>
                        <TableCell className="font-medium">{jasa.service_name}</TableCell>
                        <TableCell>{jasa.service_description}</TableCell>
                        <TableCell className="text-right">{formatRupiah(jasa.default_price)}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button aria-haspopup="true" size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleEdit(jasa)}>Edit</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(jasa.id)}>Delete</DropdownMenuItem>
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

      <JasaFormDialog open={open} setOpen={setOpen} jasa={selectedJasa} onFinished={fetchData} />
    </SidebarProvider>
  );
}

function JasaFormDialog({ open, setOpen, jasa, onFinished }: { open: boolean; setOpen: (open: boolean) => void; jasa: Jasa | null; onFinished: () => void; }) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [formData, setFormData] = React.useState({ service_name: "", service_description: "", default_price: "" });

  React.useEffect(() => {
    if (jasa) {
      setFormData({
        service_name: jasa.service_name,
        service_description: jasa.service_description || "",
        default_price: jasa.default_price.toString(),
      });
    } else {
      setFormData({ service_name: "", service_description: "", default_price: "" });
    }
  }, [jasa, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const dataToSubmit = {
      service_name: formData.service_name,
      service_description: formData.service_description,
      default_price: parseFloat(formData.default_price),
    };

    let error;
    if (jasa) {
      const { error: updateError } = await supabase.from("ServiceCatalog").update(dataToSubmit).eq("id", jasa.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase.from("ServiceCatalog").insert([dataToSubmit]);
      error = insertError;
    }

    if (error) {
      alert("Gagal menyimpan data: " + error.message);
    } else {
      alert(`Jasa berhasil ${jasa ? 'diperbarui' : 'ditambahkan'}!`);
      onFinished();
      setOpen(false);
    }
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{jasa ? "Edit Jasa" : "Tambah Jasa Baru"}</DialogTitle>
          <DialogDescription>{jasa ? "Lakukan perubahan pada detail jasa." : "Isi detail untuk menambahkan jasa baru."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="service_name" className="text-right">Nama Jasa</Label>
              <Input id="service_name" value={formData.service_name} onChange={handleChange} className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="service_description" className="text-right pt-2">Deskripsi</Label>
              <Textarea id="service_description" value={formData.service_description} onChange={handleChange} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="default_price" className="text-right">Harga</Label>
              <Input id="default_price" type="number" value={formData.default_price} onChange={handleChange} className="col-span-3" required />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Menyimpan...</> : (jasa ? "Simpan Perubahan" : "Tambah Jasa")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}