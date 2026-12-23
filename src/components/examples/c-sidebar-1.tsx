// Adapted from ReUI c-sidebar-1, with store navigation and an inset workspace.
import { useState, type ReactNode } from 'react'
import { LayoutDashboard, ShoppingBasket, Boxes, UsersRound, ChartNoAxesCombined, Settings2, Sun, Moon, ChevronRight } from 'lucide-react'
import { Button } from '@/components/primitives/button'
import { TooltipProvider } from '@/components/primitives/tooltip'
import {
  SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter,
  SidebarGroup, SidebarGroupLabel, SidebarGroupContent, SidebarMenu, SidebarMenuItem,
  SidebarMenuButton, SidebarInset, SidebarTrigger, useSidebar,
} from '@/components/primitives/sidebar'
import { T } from '@/i18n'

export type Page = 'dashboard' | 'register' | 'inventory' | 'credit' | 'reports' | 'settings'
export type Theme = 'light' | 'dark' | 'system'
const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'register', label: 'Sales (POS)', icon: ShoppingBasket },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'credit', label: 'Customer credit', icon: UsersRound },
  { id: 'reports', label: 'Reports', icon: ChartNoAxesCombined },
  { id: 'settings', label: 'Settings', icon: Settings2 },
] as const

type Props = {
  page: Page; go: (p: Page) => void; user: string; store: string
  toggleTheme: () => void; dark: boolean; children: ReactNode
}
function ShellContent({ page, go, user, store, toggleTheme, dark, children }: Props) {
  const { setOpenMobile } = useSidebar()
  const select = (p: Page) => { go(p); setOpenMobile(false) }
  const navGroup = (label: string, items: typeof navigation[number][]) => <SidebarGroup>
    <SidebarGroupLabel>{T(label)}</SidebarGroupLabel>
    <SidebarGroupContent><SidebarMenu>
      {items.map(({ id, label: text, icon: Icon }) => <SidebarMenuItem key={id}>
        <SidebarMenuButton className="workspace-nav-item" isActive={page === id} aria-current={page === id ? 'page' : undefined} onClick={() => select(id)} tooltip={T(text)}>
          <Icon aria-hidden="true"/><span>{T(text)}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>)}
    </SidebarMenu></SidebarGroupContent>
  </SidebarGroup>
  return <>
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu><SidebarMenuItem><SidebarMenuButton size="lg" onClick={() => select('dashboard')}>
          <img className="store-mark" src="/smart-pos-icon.svg" alt="" width="34" height="34"/>
          <span className="sidebar-name"><strong>Smart POS</strong><small>{store}</small></span>
        </SidebarMenuButton></SidebarMenuItem></SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {navGroup('Workspace', [...navigation.slice(0, 2)])}
        {navGroup('Management', [...navigation.slice(2, 5)])}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem><SidebarMenuButton className="workspace-nav-item" isActive={page === 'settings'} aria-current={page === 'settings' ? 'page' : undefined} onClick={() => select('settings')} tooltip={T('Settings')}>
            <Settings2/><span>{T('Settings')}</span>
          </SidebarMenuButton></SidebarMenuItem>
          <SidebarMenuItem><SidebarMenuButton size="lg" onClick={() => select('settings')}>
            <span className="user-mark">{user.slice(0, 1).toUpperCase()}</span>
            <span className="sidebar-name"><strong>{user}</strong><small>{T('Account')}</small></span>
          </SidebarMenuButton></SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
    <SidebarInset className="workspace-inset">
      <header className="workspace-header">
        <SidebarTrigger aria-label="Toggle navigation"/>
        <span className="header-divider"/>
        <div className="breadcrumb"><span>{T('Workspace')}</span><ChevronRight size={15}/><strong>{T(navigation.find(n => n.id === page)?.label ?? 'Dashboard')}</strong></div>
        <Button className="theme-toggle" variant="outline" size="icon" onClick={toggleTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
          {dark ? <Sun/> : <Moon/>}
        </Button>
      </header>
      <main className="workspace-content" key={page}>{children}</main>
    </SidebarInset>
  </>
}
export function WorkspaceShell(props: Props) {
  const [open, setOpen] = useState(true)
  return <TooltipProvider delay={250}><SidebarProvider open={open} onOpenChange={setOpen} className="app-shell">
    <ShellContent {...props}/>
  </SidebarProvider></TooltipProvider>
}
