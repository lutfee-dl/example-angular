import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DimEmployeeService, DimEmployeeModel } from './dimemployee.service';

@Component({
  selector: 'app-dimemployee',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './employee.html',
  styleUrls: ['./employee.css']
})
export class DimEmployeeComponent implements OnInit {

  public readonly formFields = [
    { key: 'FirstName', label: 'First Name', type: 'text', required: true, maxLength: 50 },
    { key: 'LastName', label: 'Last Name', type: 'text', required: true, maxLength: 50 },
    { key: 'EmployeeNationalIDAlternateKey', label: 'National ID', type: 'text', required: false, maxLength: 15 },
    { key: 'Title', label: 'Job Title', type: 'text', required: false, maxLength: 50 },
    { key: 'SalesTerritoryKey', label: 'Territory Key', type: 'number', required: false, maxLength: null },
    { key: 'NameStyle', label: 'Name Style', type: 'checkbox', required: true, maxLength: null }
  ];

  private service = inject(DimEmployeeService);
  private fb = inject(FormBuilder);

  // Data Signals
  public dataList = signal<DimEmployeeModel[]>([]);
  public isLoading = signal<boolean>(false);
  
  // Modal & Mode Signals
  public showModal = signal<boolean>(false);
  public isEditMode = signal<boolean>(false); 
  public isViewMode = signal<boolean>(false); 

  // Search & Sort Signals
  public searchTerm = signal<string>('');
  public sortColumn = signal<string>('');
  public sortDirection = signal<'asc' | 'desc'>('asc');

  public employeeForm!: FormGroup;

  constructor() {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadData();
  }

  // --- Computed: Filter & Sort Logic ---
  public filteredList = computed(() => {
    let data = [...this.dataList()];
    const term = this.searchTerm().toLowerCase();
    const col = this.sortColumn();
    const dir = this.sortDirection();

    // 1. Search
    if (term) {
      data = data.filter(item => {
        return this.formFields.some(field => {
          const val = (item as any)[field.key];
          return val ? String(val).toLowerCase().includes(term) : false;
        });
      });
    }

    // 2. Sort
    if (col) {
      data.sort((a, b) => {
        const valA = (a as any)[col];
        const valB = (b as any)[col];
        if (valA == null) return 1;
        if (valB == null) return -1;
        if (valA < valB) return dir === 'asc' ? -1 : 1;
        if (valA > valB) return dir === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return data;
  });

  private initForm(): void {
    const group: any = { EmployeeKey: [0] };
    this.formFields.forEach(field => {
      const validators = [];
      if (field.required) validators.push(Validators.required);
      if (field.maxLength) validators.push(Validators.maxLength(field.maxLength));
      group[field.key] = [field.type === 'checkbox' ? false : '', validators];
    });
    this.employeeForm = this.fb.group(group);
  }

  public loadData(): void {
    this.isLoading.set(true);
    this.service.getAll().subscribe({
      next: (res) => { this.dataList.set(res); this.isLoading.set(false); },
      error: (err) => { console.error(err); this.isLoading.set(false); }
    });
  }

  // [VIEW DETAIL] ดึงข้อมูลรายตัว + ล็อคฟอร์ม
  public openDetail(id: number): void {
    this.isLoading.set(true);
    this.service.getById(id).subscribe({
      next: (res) => {
        this.isViewMode.set(true);
        this.isEditMode.set(false);
        this.employeeForm.patchValue(res);
        this.employeeForm.disable();
        this.showModal.set(true);
        this.isLoading.set(false);
      },
      error: (err) => { alert('Error: ' + err.message); this.isLoading.set(false); }
    });
  }

  // [EDIT] ดึงข้อมูลรายตัว + ปลดล็อคฟอร์ม
  public openEdit(id: number): void {
    this.isLoading.set(true);
    this.service.getById(id).subscribe({
      next: (res) => {
        this.isViewMode.set(false);
        this.isEditMode.set(true);
        this.employeeForm.enable();
        this.employeeForm.patchValue(res);
        this.showModal.set(true);
        this.isLoading.set(false);
      },
      error: (err) => { alert('Error: ' + err.message); this.isLoading.set(false); }
    });
  }

  // [CREATE]
  public openCreate(): void {
    this.isViewMode.set(false);
    this.isEditMode.set(false);
    this.employeeForm.enable();
    
    // Reset Form
    const resetValues: any = { EmployeeKey: 0 };
    this.formFields.forEach(f => resetValues[f.key] = f.type === 'checkbox' ? false : '');
    this.employeeForm.reset(resetValues);
    
    this.showModal.set(true);
  }

  public onSubmit(): void {
    if (this.employeeForm.invalid) return;
    const formData = this.employeeForm.getRawValue(); // ใช้ getRawValue เพื่อเอาค่าแม้ form จะ disable (เผื่อเคสอื่น)
    this.isLoading.set(true);

    const action$ = this.isEditMode() 
      ? this.service.update(formData.EmployeeKey, formData)
      : this.service.create(formData);

    action$.subscribe({
      next: () => { this.loadData(); this.onClose(); },
      error: (err) => { 
        alert('Failed: ' + (err.error?.message || err.message)); 
        this.isLoading.set(false); 
      }
    });
  }

  public onClose(): void {
    this.showModal.set(false);
  }

  public onDelete(item: DimEmployeeModel): void {
    if (confirm(`Delete ID: ${item.EmployeeKey}?`)) {
      this.service.delete(item.EmployeeKey).subscribe({
        next: () => this.loadData(),
        error: (err) => alert('Cannot delete: ' + err.message)
      });
    }
  }

  public onSort(columnKey: string): void {
    if (this.sortColumn() === columnKey) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortColumn.set(columnKey);
      this.sortDirection.set('asc');
    }
  }
}