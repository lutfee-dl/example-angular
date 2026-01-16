import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
export interface ProductModel {
  ProductKey: number;
  EnglishProductName: string;
  ListPrice: number | null;
  StandardCost: number | null;
  Color: string;
  SafetyStockLevel: number;
  LargePhoto?: { type: string, data: number[] };
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/products'; // แก้ URL ตามจริง

  getAll() { return this.http.get<ProductModel[]>(this.apiUrl); }
  getById(id: number) { return this.http.get<ProductModel>(`${this.apiUrl}/${id}`); }
  create(data: ProductModel) { return this.http.post(this.apiUrl, data); }
  update(id: number, data: ProductModel) { return this.http.put(`${this.apiUrl}/${id}`, data); }
  delete(id: number) { return this.http.delete(`${this.apiUrl}/${id}`); }
}