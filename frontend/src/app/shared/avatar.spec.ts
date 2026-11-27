import { TestBed } from '@angular/core/testing';
import { Avatar } from './avatar';

describe('Avatar', () => {
  it('shows the image, then the initial when the image fails to load', () => {
    const fixture = TestBed.createComponent(Avatar);
    fixture.componentRef.setInput('src', 'https://img.test/a.png');
    fixture.componentRef.setInput('name', 'sarra');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('img')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(el.querySelector('img')).toBeNull();
    expect(el.textContent?.trim()).toBe('s');
  });
});
