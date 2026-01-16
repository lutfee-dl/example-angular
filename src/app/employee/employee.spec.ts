import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DimEmployeeComponent } from './employee';

describe('Employee', () => {
  let component: DimEmployeeComponent;
  let fixture: ComponentFixture<DimEmployeeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DimEmployeeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DimEmployeeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
