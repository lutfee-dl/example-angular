import { Routes } from '@angular/router';
import { ProductComponent } from './product/product';
import { DimEmployeeComponent } from './employee/employee';

export const routes: Routes = [
    {
        path: '', component: ProductComponent
    },
    {
        path: 'employees', component: DimEmployeeComponent
    }
];