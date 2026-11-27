
import { useEffect, useState } from 'react'
import {
  Activity, Bell, Box, CheckCircle2, ChevronDown,
  CircleDot, Cloud, Code2, Command, Container,
  GitBranch, GitCommit, LayoutDashboard, Layers,
  Menu, MoreHorizontal, Network, RefreshCw,
  Rocket, Server, Settings, ShieldCheck, Terminal,
  TrendingUp, Workflow, X, Zap
} from 'lucide-react'

const API = '/api'

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Applications', icon: Box },
  { label: 'Kubernetes', icon: Network },
  { label: 'Deployments', icon: Rocket },
  { label: 'Git Repository', icon: GitBranch },
  { label: 'Argo CD', icon: Workflow },
]

function Status({ children }) {
  const good = ['Healthy', 'Synced', 'Ready', 'Running'].includes(children)
  const warning = ['Progressing', 'OutOfSync', 'Pending'].includes(children)

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
      good ? 'bg-emerald-500/10 text-emerald-400' :
      warning ? 'bg-amber-500/10 text-amber-400' :
      'bg-slate-500/10 text-slate-400'
    }`}>
      <span className={`h-1.5 w-1.5 rounded-full ${
        good ? 'bg-emerald-400' : warning ? 'bg-amber-400' : 'bg-slate-400'
      }`} />
      {children}
    </span>
  )
}

function StatCard({ icon: Icon, label, value, detail, color }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#111827] p-5 transition hover:border-white/20">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400">{label}</span>
        <div className={`rounded-lg bg-white/[0.05] p-2 ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <div className="mt-5 text-3xl font-semibold tracking-tight text-white">{value}</div>
      <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
        <TrendingUp size={14} className="text-emerald-400" />
        {detail}
      </div>
    </div>
  )
}

function formatMemory(value = '') {
  if (value.endsWith('Ki')) {
    return `${(Number.parseInt(value, 10) / 1024 / 1024).toFixed(2)} GiB`
  }
  return value || 'Unavailable'
}

function App() {
  const [active, setActive] = useState('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [data, setData] = useState({
    health: null,
    nodes: [],
    pods: [],
    deployments: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  async function fetchClusterData() {
    setRefreshing(true)

    try {
      const endpoints = ['health', 'nodes', 'pods', 'deployments']
      const responses = await Promise.all(
        endpoints.map(endpoint => fetch(`${API}/${endpoint}`))
      )

      if (responses.some(response => !response.ok)) {
        throw new Error('One or more backend API requests failed')
      }

      const [health, nodes, pods, deployments] = await Promise.all(
        responses.map(response => response.json())
      )

      if (!health.kubernetes_connected) {
        throw new Error('Backend cannot connect to Kubernetes')
      }

      setData({ health, nodes, pods, deployments })
      setError('')
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message || 'Unable to connect to backend')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchClusterData()
    const interval = setInterval(fetchClusterData, 10000)
    return () => clearInterval(interval)
  }, [])

  const runningPods = data.pods.filter(pod => pod.status === 'Running').length
  const readyDeployments = data.deployments.filter(
    deployment => deployment.ready >= deployment.desired
  ).length

  const readyNodes = data.nodes.filter(node => node.status === 'Ready').length
  const primaryNode = data.nodes[0]

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-200">
      <div className="flex min-h-screen">

        <aside className={`${sidebarOpen ? 'fixed inset-y-0 left-0 z-50 flex w-64' : 'hidden'} w-64 shrink-0 flex-col border-r border-white/[0.07] bg-[#0c1220] lg:flex`}>
          <div className="flex h-[76px] items-center justify-between border-b border-white/[0.07] px-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-600 p-2 shadow-lg shadow-violet-600/20">
                <Command size={22} className="text-white" />
              </div>
              <div>
                <div className="font-semibold tracking-wide text-white">NEXUS<span className="text-violet-400">OPS</span></div>
                <div className="text-[10px] tracking-[2px] text-slate-500">GITOPS PLATFORM</div>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="text-slate-400 lg:hidden"><X size={20}/></button>
          </div>

          <div className="px-4 pt-7">
            <div className="mb-3 px-3 text-[10px] font-semibold tracking-[2px] text-slate-600">WORKSPACE</div>
            <div className="mb-6 flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.03] p-3">
              <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400"><Cloud size={18}/></div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-white">AWS Production</div>
                <div className="text-xs text-slate-500">K3s · Kubernetes</div>
              </div>
              <ChevronDown size={15} className="text-slate-500"/>
            </div>

            <div className="mb-3 px-3 text-[10px] font-semibold tracking-[2px] text-slate-600">PLATFORM</div>
            <nav className="space-y-1">
              {navigation.map(item => {
                const Icon = item.icon
                return (
                  <button key={item.label} onClick={() => {setActive(item.label);setSidebarOpen(false)}} className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${active === item.label ? 'border border-violet-500/20 bg-violet-500/10 text-violet-300' : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'}`}>
                    <Icon size={18}/>
                    {item.label}
                    {item.label === 'Applications' && <span className="ml-auto rounded-md bg-white/[0.08] px-2 py-0.5 text-[10px]">{data.deployments.length}</span>}
                  </button>
                )
              })}
            </nav>
          </div>

          <div className="mt-auto p-4">
            <div className="rounded-xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-blue-500/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-violet-300"><Zap size={16}/><span className="text-xs font-semibold">GitOps automation</span></div>
              <p className="text-xs leading-5 text-slate-400">Deploy continuously. Monitor everything. Keep your infrastructure in sync.</p>
            </div>
            <button onClick={() => setActive('Settings')} className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 hover:bg-white/[0.04]"><Settings size={18}/> Settings</button>
            <div className="mt-3 flex items-center gap-3 border-t border-white/[0.07] pt-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-blue-500 text-sm font-bold text-white">DO</div>
              <div><div className="text-sm font-medium text-white">DevOps Admin</div><div className="text-xs text-slate-500">Administrator</div></div>
              <MoreHorizontal className="ml-auto text-slate-500" size={19}/>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="flex h-[76px] items-center justify-between border-b border-white/[0.07] px-5 md:px-8">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(true)} className="text-slate-400 lg:hidden"><Menu/></button>
              <div>
                <div className="text-sm text-slate-500">Workspace / <span className="text-slate-300">{active}</span></div>
                <div className="mt-0.5 text-xs text-slate-600">Live Kubernetes monitoring</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs sm:flex ${data.health?.kubernetes_connected ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400' : 'border-amber-500/20 bg-amber-500/5 text-amber-400'}`}>
                <CircleDot size={12}/> {data.health?.kubernetes_connected ? 'LIVE CLUSTER' : 'API OFFLINE'}
              </div>
              <button onClick={fetchClusterData} disabled={refreshing} className="rounded-lg border border-white/10 p-2 text-slate-400 hover:bg-white/5 disabled:opacity-50" title="Refresh data">
                <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''}/>
              </button>
              <Bell size={18} className="text-slate-400"/>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-sm font-semibold text-white">D</div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] space-y-7 p-5 md:p-8">
            <section className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-sm text-violet-400"><Activity size={15}/> INFRASTRUCTURE OVERVIEW</div>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white md:text-4xl">Command Center<span className="text-violet-400">.</span></h1>
                <p className="mt-2 text-sm text-slate-500">Live infrastructure data from your EC2-hosted Kubernetes cluster.</p>
              </div>
              <div className="text-xs text-slate-500">
                {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : 'Waiting for cluster data'}
              </div>
            </section>

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
                API connection problem: {error}. Check that Flask and your SSH tunnel are running.
              </div>
            )}

            {loading && (
              <div className="rounded-xl border border-white/[0.07] bg-[#111827] p-4 text-sm text-slate-400">
                Connecting to Kubernetes and loading cluster information...
              </div>
            )}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard icon={Server} label="Cluster nodes" value={data.nodes.length} detail={`${readyNodes} ready`} color="text-blue-400"/>
              <StatCard icon={Container} label="Running pods" value={runningPods} detail={`${data.pods.length} total pods`} color="text-emerald-400"/>
              <StatCard icon={Rocket} label="Deployments" value={data.deployments.length} detail={`${readyDeployments} ready`} color="text-violet-400"/>
              <StatCard icon={ShieldCheck} label="Kubernetes health" value={data.health?.kubernetes_connected ? 'Online' : 'Offline'} detail={data.health?.status || 'Waiting for API'} color="text-amber-400"/>
            </section>

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
              <div className="rounded-xl border border-white/[0.07] bg-[#111827] p-5 xl:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><h2 className="font-semibold text-white">Kubernetes deployments</h2><p className="mt-1 text-xs text-slate-500">Actual deployment readiness from the cluster API</p></div>
                  <Status>{data.health?.kubernetes_connected ? 'Ready' : 'Offline'}</Status>
                </div>
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-sm">
                    <thead><tr className="border-b border-white/[0.07] text-xs text-slate-500">
                      <th className="pb-3 font-medium">DEPLOYMENT</th>
                      <th className="pb-3 font-medium">NAMESPACE</th>
                      <th className="pb-3 font-medium">READY</th>
                      <th className="pb-3 font-medium">AVAILABLE</th>
                      <th className="pb-3 font-medium">HEALTH</th>
                    </tr></thead>
                    <tbody>
                      {data.deployments.map(deployment => {
                        const healthy = deployment.ready >= deployment.desired
                        return (
                          <tr key={`${deployment.namespace}-${deployment.name}`} className="border-b border-white/[0.05] last:border-0">
                            <td className="py-4 font-medium text-slate-200">{deployment.name}</td>
                            <td className="py-4 text-xs text-slate-400">{deployment.namespace}</td>
                            <td className="py-4 font-mono text-xs text-slate-300">{deployment.ready}/{deployment.desired}</td>
                            <td className="py-4 font-mono text-xs text-slate-300">{deployment.available}</td>
                            <td className="py-4"><Status>{healthy ? 'Healthy' : 'Progressing'}</Status></td>
                          </tr>
                        )
                      })}
                      {!loading && data.deployments.length === 0 && (
                        <tr><td colSpan="5" className="py-6 text-center text-slate-500">No deployments found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-[#111827] p-5">
                <div className="flex items-center justify-between"><h2 className="font-semibold text-white">Cluster capacity</h2><span className="rounded-md bg-blue-500/10 px-2 py-1 text-[10px] text-blue-400">NODE DATA</span></div>
                {primaryNode ? (
                  <>
                    <div className="mt-6 flex items-center gap-4">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-emerald-500/30 text-emerald-400">
                        <Server size={30}/>
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white">{primaryNode.name}</div>
                        <div className="mt-2"><Status>{primaryNode.status === 'Ready' ? 'Ready' : 'Not Ready'}</Status></div>
                      </div>
                    </div>
                    <div className="mt-7 space-y-5">
                      <div>
                        <div className="mb-2 flex justify-between text-xs"><span className="text-slate-400">CPU capacity</span><span className="text-white">{primaryNode.cpu} cores</span></div>
                        <div className="h-1.5 rounded-full bg-slate-700"><div className="h-full w-full rounded-full bg-blue-400"/></div>
                      </div>
                      <div>
                        <div className="mb-2 flex justify-between text-xs"><span className="text-slate-400">Memory capacity</span><span className="text-white">{formatMemory(primaryNode.memory)}</span></div>
                        <div className="h-1.5 rounded-full bg-slate-700"><div className="h-full w-full rounded-full bg-violet-400"/></div>
                      </div>
                      <div className="border-t border-white/[0.07] pt-4 text-xs text-slate-400">
                        Kubelet version: <span className="text-slate-200">{primaryNode.kubelet_version}</span>
                      </div>
                    </div>
                  </>
                ) : <p className="mt-6 text-sm text-slate-500">Waiting for node information...</p>}
                <p className="mt-4 text-[10px] text-slate-500">Capacity values are hardware resources, not utilization percentages.</p>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-xl border border-white/[0.07] bg-[#111827] p-5">
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Workflow className="text-violet-400" size={19}/><h2 className="font-semibold text-white">GitOps pipeline</h2></div><Status>Ready</Status></div>
                <p className="mt-1 text-xs text-slate-500">Illustrative deployment workflow — not live pipeline telemetry</p>
                <div className="mt-7 flex items-center justify-between gap-1">
                  {[
                    {icon: GitBranch,label:'Git Push'},
                    {icon: GitBranch,label:'Detect'},
                    {icon: RefreshCw,label:'Argo CD'},
                    {icon: Layers,label:'Deploy'},
                  ].map(step => {
                    const Icon = step.icon
                    return <div key={step.label} className="flex flex-1 flex-col items-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-300"><Icon size={19}/></div>
                      <span className="mt-2 text-[10px] text-slate-400">{step.label}</span>
                    </div>
                  })}
                </div>
                <div className="mt-6 rounded-lg border border-white/[0.06] bg-white/[0.025] p-3 text-xs text-slate-400"><span className="text-violet-300">Repository:</span> Gitops-Argocd-demo <span className="mx-2 text-slate-600">·</span><span className="text-violet-300">Branch:</span> main</div>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-[#111827] p-5">
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Activity className="text-blue-400" size={19}/><h2 className="font-semibold text-white">Pod status by namespace</h2></div></div>
                <div className="mt-5 space-y-4">
                  {Object.entries(data.pods.reduce((groups, pod) => {
                    groups[pod.namespace] = (groups[pod.namespace] || 0) + 1
                    return groups
                  }, {})).map(([namespace, count]) => (
                    <div key={namespace} className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                      <div className="text-sm text-slate-300">{namespace}</div>
                      <div className="text-sm font-mono text-violet-300">{count} pods</div>
                    </div>
                  ))}
                  {!loading && data.pods.length === 0 && <p className="text-sm text-slate-500">No pods found.</p>}
                </div>
              </div>
            </section>

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] py-5 text-xs text-slate-600">
              <span className="flex items-center gap-2"><Code2 size={14}/> NEXUS OPS · GitOps Control Center</span>
              <span className="flex items-center gap-2"><Terminal size={14}/> React · Tailwind CSS · Flask · K3s</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-500"/> {data.health?.kubernetes_connected ? 'Live cluster data' : 'Waiting for connection'}</span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
