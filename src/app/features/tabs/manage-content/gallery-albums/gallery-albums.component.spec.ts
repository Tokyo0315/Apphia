import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GalleryAlbumsComponent } from './gallery-albums.component';

describe('GalleryAlbumsComponent', () => {
  let component: GalleryAlbumsComponent;
  let fixture: ComponentFixture<GalleryAlbumsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GalleryAlbumsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GalleryAlbumsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
