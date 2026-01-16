import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { ProductService } from './product.service';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './product.html',
  styleUrls: ['./product.css']
})
export class ProductComponent implements OnInit {

  // Config Fields (ใช้สำหรับสร้าง Form ใน Modal)
  public readonly formFields = [
    { key: 'EnglishProductName', label: 'Product Name', type: 'text', required: true, maxLength: 50 },
    { key: 'ListPrice', label: 'Price', type: 'number', required: false, isNumber: true },
    { key: 'StandardCost', label: 'Cost', type: 'number', required: false, isNumber: true },
    { key: 'Color', label: 'Color', type: 'text', required: false, maxLength: 15 },
    { key: 'SafetyStockLevel', label: 'Safety Stock', type: 'number', required: true, isNumber: true }
  ];

  private service = inject(ProductService);
  private fb = inject(FormBuilder);

  // Signals
  public dataList = signal<any[]>([]);
  public isLoading = signal<boolean>(false);
  public showModal = signal<boolean>(false);
  public isEditMode = signal<boolean>(false); 
  public isViewMode = signal<boolean>(false); 
  public searchTerm = signal<string>('');
  
  public productForm!: FormGroup;

  constructor() {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadData();
  }

  // Filter Logic
  public filteredList = computed(() => {
    let data = [...this.dataList()];
    const term = this.searchTerm().toLowerCase();
    
    if (term) {
      data = data.filter(item => 
        String(item.EnglishProductName).toLowerCase().includes(term) ||
        String(item.Color).toLowerCase().includes(term)
      );
    }
    return data;
  });

  private initForm(): void {
    const group: any = { ProductKey: [0] };
    this.formFields.forEach(field => {
      const validators = [];
      if (field.required) validators.push(Validators.required);
      group[field.key] = [null, validators];
    });
    this.productForm = this.fb.group(group);
  }

  public loadData(): void {
    this.isLoading.set(true);
    this.service.getAll().subscribe({
      next: (res) => { this.dataList.set(res); this.isLoading.set(false); },
      error: (err) => { console.error(err); this.isLoading.set(false); }
    });
  }

  // --- Actions ---
  public openCreate(): void {
    this.isViewMode.set(false);
    this.isEditMode.set(false);
    this.productForm.enable();
    const defaults: any = { ProductKey: 0 };
    this.formFields.forEach(f => defaults[f.key] = null);
    this.productForm.reset(defaults);
    this.showModal.set(true);
  }

  public openEdit(item: any): void {
    this.isViewMode.set(false);
    this.isEditMode.set(true);
    this.productForm.enable();
    this.productForm.patchValue(item);
    this.showModal.set(true);
  }

  public openDetail(item: any): void {
    this.isViewMode.set(true);
    this.isEditMode.set(false);
    this.productForm.patchValue(item);
    this.productForm.disable();
    this.showModal.set(true);
  }

  public enableEditMode(): void {
  this.isViewMode.set(false);
  this.isEditMode.set(true); 
  this.productForm.enable();
}

  public onDelete(item: any): void {
    if(confirm(`Delete ${item.EnglishProductName}?`)) {
       this.service.delete(item.ProductKey).subscribe(() => this.loadData());
    }
  }

  public onSubmit(): void {
    if (this.productForm.invalid) return;
    const formData = this.productForm.getRawValue();
    
    const action$ = this.isEditMode() 
        ? this.service.update(formData.ProductKey, formData)
        : this.service.create(formData);
        
    action$.subscribe(() => { this.loadData(); this.onClose(); });
  }

  public onClose(): void {
    this.showModal.set(false);
  }

  // Helper แปลงรูปภาพ
  getImgSrc(bufferObj: any): string {
    if (!bufferObj?.data?.length) return 'https://placehold.co/600x400?text=No+Image';
    try {
        const binary = String.fromCharCode(...new Uint8Array(bufferObj.data));
        return 'data:image/jpeg;base64,' + window.btoa(binary);
    } catch { return 'https://placehold.co/600x400?text=Error'; }
  }
}