import { Copy, KeyRound, MailPlus, ShieldCheck, UserCog, UserPlus } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { prisma } from '@/lib/db';
import { requireAnyRole } from '@/lib/session';
import { roleLabels } from '@/lib/roles';
import { formatDate } from '@/lib/format';
import { createInviteAction, createUserAction, resetPasswordAction, revokeInviteAction, updateUserAction } from '@/app/actions/users';

const roleOptions = ['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR', 'VERIFIER', 'MEMBER'] as const;

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ invite?: string; error?: string; created?: string; reset?: string }> }) {
  const user = await requireAnyRole(['SUPER_ADMIN']);
  const params = await searchParams;
  const [users, branches, invites] = await Promise.all([
    prisma.user.findMany({ include: { branch: true }, orderBy: { createdAt: 'desc' }, take: 200 }),
    prisma.branch.findMany({ orderBy: { name: 'asc' } }),
    prisma.userInvite.findMany({ include: { branch: true, invitedBy: true }, orderBy: { createdAt: 'desc' }, take: 30 })
  ]);

  return (
    <AppShell user={user}>
      <PageHeader
        title="Manajemen User"
        description="Kelola akun pengelola, reset password, status aktif, cabang, peran akses, dan undangan anggota dari UI."
      />

      {params.invite ? (
        <section className="card alert success-alert" style={{ marginBottom: 18 }}>
          <strong>Link undangan berhasil dibuat.</strong>
          <p>Salin link ini lalu kirim manual melalui WhatsApp/email keluarga:</p>
          <code className="copy-code">{params.invite}</code>
        </section>
      ) : null}
      {params.error ? <div className="alert" style={{ marginBottom: 18 }}>Terjadi kesalahan input. Pastikan email unik dan password minimal 8 karakter.</div> : null}

      <section className="grid two-panel-grid" style={{ marginBottom: 18 }}>
        <form className="card form-section" action={createUserAction}>
          <h2><UserPlus size={21} aria-hidden="true" />Tambah user langsung</h2>
          <label>Nama<input name="name" required /></label>
          <label>Username<input name="username" placeholder="Kosongkan untuk otomatis" /></label>
          <label>Email<input name="email" type="email" required /></label>
          <label>Password awal<input name="password" type="password" minLength={8} required placeholder="Minimal 8 karakter" /></label>
          <div className="two-col">
            <label>Role
              <select name="role" defaultValue="MEMBER">
                {roleOptions.map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}
              </select>
            </label>
            <label>Cabang
              <select name="branchId" defaultValue="">
                <option value="">Tanpa cabang</option>
                {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
              </select>
            </label>
          </div>
          <label className="checkbox-row"><input type="checkbox" name="isActive" defaultChecked /> Aktif</label>
          <button className="button primary" type="submit"><ShieldCheck size={17} />Simpan user</button>
        </form>

        <form className="card form-section" action={createInviteAction}>
          <h2><MailPlus size={21} aria-hidden="true" />Buat undangan anggota</h2>
          <label>Email tujuan<input name="email" type="email" required /></label>
          <label>Nama penerima<input name="name" placeholder="Opsional" /></label>
          <div className="two-col">
            <label>Role awal
              <select name="role" defaultValue="MEMBER">
                {roleOptions.map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}
              </select>
            </label>
            <label>Cabang
              <select name="branchId" defaultValue="">
                <option value="">Tanpa cabang</option>
                {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
              </select>
            </label>
          </div>
          <small className="help-text">Sistem membuat link undangan. Pengiriman email otomatis belum diaktifkan, jadi link dikirim manual.</small>
          <button className="button primary" type="submit"><Copy size={17} />Buat link undangan</button>
        </form>
      </section>

      <section className="card" style={{ marginBottom: 18 }}>
        <div className="section-title-row">
          <div>
            <h2><UserCog size={21} aria-hidden="true" />Daftar user</h2>
            <p>Ubah role/cabang/status aktif dan reset password tanpa masuk database manual.</p>
          </div>
        </div>
        <div className="table-card table-card-inner">
          <table>
            <thead><tr><th>User</th><th>Role & cabang</th><th>Status</th><th>Update akses</th><th>Reset password</th></tr></thead>
            <tbody>
              {users.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.name}</strong><br /><small>@{item.username || '-'} · {item.email}</small></td>
                  <td>{roleLabels[item.role]}<br /><small>{item.branch?.name || 'Tanpa cabang'}</small></td>
                  <td>{item.isActive ? <span className="status status-verified">Aktif</span> : <span className="status status-rejected">Nonaktif</span>}</td>
                  <td>
                    <form className="compact-form" action={updateUserAction}>
                      <input type="hidden" name="userId" value={item.id} />
                      <input name="name" defaultValue={item.name} aria-label="Nama" />
                      <input name="username" defaultValue={item.username || ''} aria-label="Username" placeholder="Username" />
                      <select name="role" defaultValue={item.role} aria-label="Role">
                        {roleOptions.map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}
                      </select>
                      <select name="branchId" defaultValue={item.branchId || ''} aria-label="Cabang">
                        <option value="">Tanpa cabang</option>
                        {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
                      </select>
                      <label className="checkbox-row compact"><input type="checkbox" name="isActive" defaultChecked={item.isActive} /> Aktif</label>
                      <button className="button" type="submit">Simpan</button>
                    </form>
                  </td>
                  <td>
                    <form className="compact-form" action={resetPasswordAction}>
                      <input type="hidden" name="userId" value={item.id} />
                      <input name="password" type="password" minLength={8} required placeholder="Password baru" />
                      <button className="button" type="submit"><KeyRound size={16} />Reset</button>
                    </form>
                  </td>
                </tr>
              ))}
              {users.length === 0 ? <tr><td colSpan={5} className="empty">Belum ada user.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="section-title-row">
          <div>
            <h2>Riwayat undangan</h2>
            <p>Undangan berlaku 14 hari sejak dibuat.</p>
          </div>
        </div>
        <div className="table-card table-card-inner">
          <table>
            <thead><tr><th>Email</th><th>Role</th><th>Cabang</th><th>Status</th><th>Kedaluwarsa</th><th>Aksi</th></tr></thead>
            <tbody>
              {invites.map((invite) => (
                <tr key={invite.id}>
                  <td><strong>{invite.email}</strong><br /><small>{invite.name || 'Tanpa nama'}</small></td>
                  <td>{roleLabels[invite.role]}</td>
                  <td>{invite.branch?.name || '-'}</td>
                  <td><span className={`status status-${invite.status === 'ACCEPTED' ? 'approved' : invite.status === 'REVOKED' || invite.status === 'EXPIRED' ? 'rejected' : 'pending'}`}>{invite.status}</span></td>
                  <td>{formatDate(invite.expiresAt)}</td>
                  <td>
                    {invite.status === 'PENDING' ? (
                      <form action={revokeInviteAction}>
                        <input type="hidden" name="inviteId" value={invite.id} />
                        <button className="button" type="submit">Cabut</button>
                      </form>
                    ) : '-'}
                  </td>
                </tr>
              ))}
              {invites.length === 0 ? <tr><td colSpan={6} className="empty">Belum ada undangan.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
