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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

type Barang = {
  id: number;
  item_name: string;
  item_description: string | null;
  vendor: string;
  vendor_address: string | null;
  default_price: number;
};

export default function BarangPage() {
  const [data, setData] = React.useState<Barang[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [open, setOpen] = React.useState(false);
  const [selectedBarang, setSelectedBarang] = React.useState<Barang | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [vendorFilter, setVendorFilter] = React.useState<string>("ALL");
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 10;

  const fetchData = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("ItemCatalog").select("*").order('id', { ascending: true });
    if (error) {
      console.error("Error fetching data:", error);
      alert("Gagal memuat data barang.");
    } else {
      setData(data as Barang[]);
    }
    setLoading(false);
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const handleEdit = (barang: Barang) => {
    setSelectedBarang(barang);
    setOpen(true);
  };

  const handleAddNew = () => {
    setSelectedBarang(null);
    setOpen(true);
  };
  
  const handleDelete = async (id: number) => {
    if(!confirm("Apakah Anda yakin ingin menghapus barang ini?")) return;

    const { data: usage, error: usageError } = await supabase
      .from("ProjectItem")
      .select("id")
      .eq("item_catalog_id", id)
      .limit(1);

    if (usageError) {
      alert("Gagal memeriksa penggunaan barang: " + usageError.message);
      return;
    }

    if (usage && usage.length > 0) {
      alert("Gagal menghapus: Barang ini sedang digunakan di salah satu project. Hapus dari project terlebih dahulu.");
      return;
    }

    const { error: deleteError } = await supabase.from("ItemCatalog").delete().eq("id", id);
    if(deleteError) {
       alert("Gagal menghapus barang: " + deleteError.message);
    } else {
       alert("Barang berhasil dihapus.");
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

  const uniqueVendors = React.useMemo(() => {
    const vendors = data.map(item => item.vendor).filter(Boolean);
    return Array.from(new Set(vendors)).sort();
  }, [data]);

  const filteredData = React.useMemo(() => {
    return data.filter((barang) => {
      const matchesSearch = 
        barang.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        barang.item_description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesVendor = vendorFilter === "ALL" || barang.vendor === vendorFilter;

      return matchesSearch && matchesVendor;
    });
  }, [data, searchQuery, vendorFilter]);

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
              <BreadcrumbItem className="hidden md:block"><BreadcrumbLink href="/barang">Barang</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem><BreadcrumbPage>Overview</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold md:text-2xl">Manajemen Barang</h1>
            <Button size="sm" onClick={handleAddNew}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Tambah Barang
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Input
                placeholder="Cari barang berdasarkan nama atau deskripsi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={vendorFilter} onValueChange={setVendorFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter Vendor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Semua Vendor</SelectItem>
                {uniqueVendors.map((vendor) => (
                  <SelectItem key={vendor} value={vendor}>{vendor}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-full">
          </div>

          <Card>
            <CardHeader><CardTitle>Daftar Barang</CardTitle><CardDescription>Kelola daftar barang yang tersedia di inventaris Anda.</CardDescription></CardHeader>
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
                <Table className="table-fixed">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[20%]">Nama Barang</TableHead>
                      <TableHead className="w-[25%]">Deskripsi</TableHead>
                      <TableHead className="w-[15%]">Harga</TableHead>
                      <TableHead className="w-[15%]">Vendor</TableHead>
                      <TableHead className="w-[20%]">Alamat Vendor</TableHead>
                      <TableHead className="w-[5%]"><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedData.map((barang) => (
                      <TableRow key={barang.id}>
                        <TableCell className="font-medium truncate">{barang.item_name}</TableCell>
                        <TableCell className="truncate">{barang.item_description}</TableCell>
                        <TableCell>{formatRupiah(barang.default_price)}</TableCell>
                        <TableCell className="truncate">{barang.vendor}</TableCell>
                        <TableCell className="truncate">{barang.vendor_address}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button aria-haspopup="true" size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleEdit(barang)}>Edit</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(barang.id)}>Delete</DropdownMenuItem>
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
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <div className="text-sm">
                      Halaman {currentPage} dari {totalPages}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </SidebarInset>

      <BarangFormDialog open={open} setOpen={setOpen} barang={selectedBarang} onFinished={fetchData} />
    </SidebarProvider>
  );
}

function BarangFormDialog({ open, setOpen, barang, onFinished }: { open: boolean; setOpen: (open: boolean) => void; barang: Barang | null; onFinished: () => void; }) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [formData, setFormData] = React.useState({ item_name: "", item_description: "", vendor: "", vendor_address: "", default_price: "" });

  React.useEffect(() => {
    if (barang) {
      setFormData({
        item_name: barang.item_name,
        item_description: barang.item_description || "",
        vendor: barang.vendor,
        vendor_address: barang.vendor_address || "",
        default_price: barang.default_price.toString(),
      });
    } else {
      setFormData({ item_name: "", item_description: "", vendor: "", vendor_address: "", default_price: "" });
    }
  }, [barang, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const dataToSubmit = {
      item_name: formData.item_name,
      item_description: formData.item_description,
      vendor: formData.vendor,
      vendor_address: formData.vendor_address,
      default_price: parseFloat(formData.default_price),
    };

    let response;
    try {
      if (barang) {
        response = await fetch(`/api/barang/${barang.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(dataToSubmit),
        });
      } else {
        response = await fetch('/api/barang', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(dataToSubmit),
        });
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Gagal ${barang ? 'memperbarui' : 'menambahkan'} barang`);
      }

      alert(`Barang berhasil ${barang ? 'diperbarui' : 'ditambahkan'}!`);
      onFinished();
      setOpen(false);

    } catch (error: any) {
      alert(`Gagal menyimpan data: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{barang ? "Edit Barang" : "Tambah Barang Baru"}</DialogTitle>
          <DialogDescription>{barang ? "Lakukan perubahan pada detail barang." : "Isi detail untuk menambahkan barang baru."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-5 items-center gap-4">
              <Label htmlFor="item_name" className="col-span-2 text-right">Nama</Label>
              <Input id="item_name" value={formData.item_name} onChange={handleChange} className="col-span-3" required />
            </div>
            <div className="grid grid-cols-5 items-center gap-4">
              <Label htmlFor="item_description" className="col-span-2 text-right">Deskripsi</Label>
              <Input id="item_description" value={formData.item_description} onChange={handleChange} className="col-span-3" />
            </div>
            <div className="grid grid-cols-5 items-center gap-4">
              <Label htmlFor="default_price" className="col-span-2 text-right">Harga</Label>
              <Input id="default_price" type="number" value={formData.default_price} onChange={handleChange} className="col-span-3" required />
            </div>
             <div className="grid grid-cols-5 items-center gap-4">
              <Label htmlFor="vendor" className="col-span-2 text-right">Vendor</Label>
              <Input id="vendor" value={formData.vendor} onChange={handleChange} className="col-span-3" required />
            </div>
            <div className="grid grid-cols-5 items-center gap-4">
              <Label htmlFor="vendor_address" className="col-span-2 text-right">Alamat Vendor</Label>
              <Input id="vendor_address" value={formData.vendor_address} onChange={handleChange} className="col-span-3" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Menyimpan...</> : (barang ? "Simpan Perubahan" : "Tambah Barang")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}