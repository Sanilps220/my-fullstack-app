import { useEffect, useState } from 'react';
import type { IUser, UserRole } from '../../../shared/types';
import { fetchUsers } from '../api';
import './UsersPage.css';

const roles: { role: UserRole; label: string; description: string }[] = [
  { role: 'admin', label: 'Administrators', description: 'Manage users and workspace access.' },
  { role: 'manager', label: 'Managers', description: 'Coordinate work across the team.' },
  { role: 'user', label: 'Users', description: 'Collaborate on assigned tasks.' },
];

const UsersPage = () => {
  const [users, setUsers] = useState<IUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    fetchUsers()
      .then((fetchedUsers) => setUsers(fetchedUsers ?? []))
      .catch((error: unknown) => {
        console.error('Error fetching users:', error);
        setHasError(true);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <main className="users-page">
      <div className="users-page-content">
        <header className="users-page-header">
          <div>
            <p className="users-page-eyebrow">ADMINISTRATION</p>
            <h1>User overview</h1>
            <p className="users-page-subtitle">
              Review your workspace membership and role distribution.
            </p>
          </div>
          <div className="users-total" aria-live="polite">
            <span className="users-total-count">
              {isLoading ? '—' : hasError ? '—' : users.length}
            </span>
            <span className="users-total-label">total users</span>
          </div>
        </header>

        {hasError ? (
          <div className="users-message users-message--error" role="alert">
            Users could not be loaded. Please try again later.
          </div>
        ) : (
          <section className="users-role-grid" aria-label="Users by role">
            {roles.map(({ role, label, description }) => {
              const count = users.filter((user) => user.role === role).length;

              return (
                <article className="users-role-card" data-role={role} key={role}>
                  <div className="users-role-card-top">
                    <span className="users-role-mark" aria-hidden="true">
                      {label.charAt(0)}
                    </span>
                    <span className="users-role-name">{label}</span>
                  </div>
                  <p className="users-role-count" aria-live="polite">
                    {isLoading ? '—' : count}
                  </p>
                  <p className="users-role-description">{description}</p>
                  <div className="users-role-card-footer">
                    <span className="users-role-indicator" />
                    {isLoading ? 'Loading members' : count === 1 ? '1 member' : `${count} members`}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
};

export default UsersPage;
