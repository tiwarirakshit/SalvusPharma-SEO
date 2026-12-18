'use client';
import { Ico, I } from './ui';

export function LogoutButton() {
  return <button className="a-link w-full" onClick={async () => { await fetch('/admin/api/auth/logout', { method: 'POST' }); window.location.assign(window.location.origin + '/admin/login'); }}><Ico d={I.out} />Log out</button>;
}
