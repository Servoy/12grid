import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, afterEach, vi } from 'vitest';

import { CollapseDirective } from './collapse.directive';
import { GridModule } from '../12grid.module';

// ---------------------------------------------------------------------------
// CollapseDirective wires a toggle to a content element inside its host and animates
// the content open/closed with the Bootstrap classes (collapse / collapsing / show).
// The markup below mirrors the two layouts that use it:
//  - simplecollapsible: .simple-collapsible-toggle + .simple-collapsible-content
//  - collapsible: [data-toggle="collapse"] with a data-target selector
// The two setTimeout steps of the animation are driven with fake timers.
// ---------------------------------------------------------------------------

@Component({
    template: `
        <div gridCollapse>
            <div class="simple-collapsible-toggle">Toggle</div>
            <div class="simple-collapsible-content collapse" [class.show]="open" [class.in]="ng1Open">Content</div>
        </div>`,
    imports: [CollapseDirective]
})
class SimpleHost {
    open = true;
    ng1Open = false;
}

@Component({
    template: `
        <div gridCollapse>
            <a data-toggle="collapse" data-target="#panel1">Toggle</a>
            <div id="panel1" class="collapse show">Content</div>
        </div>`,
    imports: [GridModule]
})
class DataTargetHost { }

function create<T>(host: new () => T, setup?: (h: T) => void): ComponentFixture<T> {
    const fixture = TestBed.createComponent(host);
    setup?.(fixture.componentInstance);
    fixture.detectChanges();
    return fixture;
}

describe('CollapseDirective', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    const parts = (fixture: ComponentFixture<unknown>) => {
        const el = fixture.nativeElement as HTMLElement;
        const toggle = (el.querySelector('.simple-collapsible-toggle') ?? el.querySelector('[data-toggle="collapse"]')) as HTMLElement;
        const content = (el.querySelector('.simple-collapsible-content') ?? el.querySelector('#panel1')) as HTMLElement;
        return { toggle, content };
    };

    it('collapses an open content and expands it again', () => {
        vi.useFakeTimers();
        const fixture = create(SimpleHost);
        const { toggle, content } = parts(fixture);
        vi.spyOn(content, 'clientHeight', 'get').mockReturnValue(120);

        toggle.click();
        expect(toggle.classList.contains('collapsed')).toBe(true);
        expect(content.classList.contains('collapsing')).toBe(true);
        expect(content.classList.contains('show')).toBe(false);
        expect(content.style.height).toBe('120px');

        vi.advanceTimersByTime(0);
        expect(content.style.height).toBe('');
        vi.advanceTimersByTime(300);
        expect(content.classList.contains('collapsing')).toBe(false);
        expect(content.classList.contains('collapse')).toBe(true);
        expect(content.classList.contains('show')).toBe(false);

        toggle.click();
        expect(toggle.classList.contains('collapsed')).toBe(false);
        expect(content.classList.contains('collapsing')).toBe(true);
        vi.advanceTimersByTime(0);
        // animates back to the height it had before collapsing
        expect(content.style.height).toBe('120px');
        vi.advanceTimersByTime(300);
        expect(content.style.height).toBe('');
        expect(content.classList.contains('collapsing')).toBe(false);
        expect(content.classList.contains('collapse')).toBe(true);
        expect(content.classList.contains('show')).toBe(true);
    });

    it('starts collapsed when the content has no show class', () => {
        vi.useFakeTimers();
        const fixture = create(SimpleHost, h => h.open = false);
        const { toggle, content } = parts(fixture);

        // first click expands
        toggle.click();
        vi.advanceTimersByTime(300);
        expect(content.classList.contains('show')).toBe(true);
    });

    it('treats the old ng1 "in" class as open and adds show', () => {
        const fixture = create(SimpleHost, h => { h.open = false; h.ng1Open = true; });
        const { content } = parts(fixture);
        expect(content.classList.contains('show')).toBe(true);

        // open: the first click collapses
        vi.useFakeTimers();
        parts(fixture).toggle.click();
        vi.advanceTimersByTime(300);
        expect(content.classList.contains('show')).toBe(false);
    });

    it('finds the content through data-target when there is no simple-collapsible markup', () => {
        vi.useFakeTimers();
        const fixture = create(DataTargetHost);
        const { toggle, content } = parts(fixture);

        toggle.click();
        vi.advanceTimersByTime(300);
        expect(toggle.classList.contains('collapsed')).toBe(true);
        expect(content.classList.contains('show')).toBe(false);
    });
});
