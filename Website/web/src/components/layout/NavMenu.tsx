'use client';

import Link from 'next/link';
import { useState, type MouseEvent } from 'react';
import { mainNav, type NavItem, type NavLink } from '@/config/navigation';
import { slideToggle } from '@/lib/dom-effects';

const matches = (pathname: string, href: string | null | undefined) =>
  !!href &&
  href.startsWith('/') &&
  (href === '/' ? pathname === '/' : pathname.toLowerCase().startsWith(href.toLowerCase()));

const isCurrent = (pathname: string, item: NavItem) =>
  matches(pathname, item.href) ||
  !!item.columns?.some((c) => c.groups.some((g) => g.links.some((l) => matches(pathname, l.href))));

const preventDefault = (e: MouseEvent) => e.preventDefault();

function MenuLink({ link, onNavigate }: { link: NavLink; onNavigate?: () => void }) {
  if (link.href === null) {
    // The live site shows these without a destination yet ("#"). Kept, but no longer jumps to the top.
    return (
      <a href="#" onClick={preventDefault} aria-disabled="true">
        {link.label}
      </a>
    );
  }
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer">
        {link.label}
      </a>
    );
  }
  return (
    <Link href={link.href} onClick={onNavigate}>
      {link.label}
    </Link>
  );
}

/**
 * The menu list. The header shows it as the desktop menu with hover mega-menus; the mobile menu
 * shows the same list, where tapping a section title slides its links open or closed.
 */
export default function NavMenu({
  pathname,
  mobile = false,
  onNavigate,
}: {
  pathname: string;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  // Mobile only: the sections the visitor collapsed. Like the original, they start open.
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set());

  const onTitleClick = (e: MouseEvent<HTMLAnchorElement>, label: string) => {
    e.preventDefault();
    if (!mobile) return;
    const menu = e.currentTarget.nextElementSibling;
    if (menu instanceof HTMLElement) slideToggle(menu, 300);
    setToggled((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  return (
    <ul className="fs-20-400">
      {mainNav.map((item) => {
        const current = isCurrent(pathname, item);
        if (!item.columns) {
          const plain = item.label === 'Partners';
          return (
            <li
              key={item.label}
              className={
                [plain ? 'mega-menu-parent' : '', current ? 'active' : ''].filter(Boolean).join(' ') ||
                undefined
              }
            >
              <Link href={item.href!} className={plain ? undefined : 'drop-down-a'} onClick={onNavigate}>
                {item.label}
              </Link>
            </li>
          );
        }
        // Desktop: "active" marks the section of the current page. Mobile: it marks an open
        // section, which flips the arrow, as the original menu script did.
        const active = mobile ? toggled.has(item.label) : current;
        return (
          <li key={item.label} className={`drop-down mega-menu-parent${active ? ' active' : ''}`}>
            <a href="#" className="drop-down-a" onClick={(e) => onTitleClick(e, item.label)}>
              {item.label}
            </a>
            <div className="mega-menu">
              {item.columns.map((column, ci) => (
                <div className="mega-column" key={ci}>
                  {column.groups.map((group, gi) => (
                    <GroupLinks
                      key={group.title}
                      first={gi === 0}
                      title={group.title}
                      links={group.links}
                      onNavigate={onNavigate}
                    />
                  ))}
                </div>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function GroupLinks({
  first,
  title,
  links,
  onNavigate,
}: {
  first: boolean;
  title: string;
  links: NavLink[];
  onNavigate?: () => void;
}) {
  return (
    <>
      {!first && <br />}
      <h5>{title}</h5>
      {links.map((link) => (
        <MenuLink key={link.label + link.href} link={link} onNavigate={onNavigate} />
      ))}
    </>
  );
}
