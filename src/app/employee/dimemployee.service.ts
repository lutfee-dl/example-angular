import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DimEmployeeModel {
  EmployeeKey: number;
  FirstName: string;
  LastName: string;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class DimEmployeeService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3000/api';

  public getAll(): Observable<DimEmployeeModel[]> {
    return this.http.get<DimEmployeeModel[]>(`${this.baseUrl}/employees`);
  }

  public getById(id: number): Observable<DimEmployeeModel> {
    return this.http.get<DimEmployeeModel>(`${this.baseUrl}/employees/${id}`);
  }

  public create(data: DimEmployeeModel): Observable<DimEmployeeModel> {
    return this.http.post<DimEmployeeModel>(`${this.baseUrl}/employees`, data);
  }

  public update(id: number, data: DimEmployeeModel): Observable<DimEmployeeModel> {
    return this.http.put<DimEmployeeModel>(`${this.baseUrl}/employees/${id}`, data);
  }

  public delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/employees/${id}`);
  }
}