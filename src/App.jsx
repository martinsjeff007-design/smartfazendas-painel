import { useState, useEffect } from "react";

const SERVIDOR = "https://smartfazendas-servidor-production.up.railway.app";
const INSTANCIA = "Jeferson";

const initialProperties = [
  {
    id: 1,
    nome: "Fazenda Boa Vista",
    tamanho: "320 hectares",
    preco: "R$ 4.800.000",
    pagamento: "À vista com desconto ou financiamento em até 60x",
    solo: "Solo argiloso de alta fertilidade, apto para soja, milho e pecuária",
    infraestrutura: "Casa sede, 2 represas, energia elétrica, curral completo, galpão de 800m²",
    localizacao: "Município de Rondonópolis - MT, a 45 km da cidade, asfalto até a porteira",
    mostrarLocalizacao: true,
    ativa: true,
  },
];

const CHAVE = "smartfazendas_props";

function salvarLocal(props) {
  localStorage.setItem(CHAVE, JSON.stringify(props));
}

function carregarLocal() {
  try {
    const s = localStorage.getItem(CHAVE);
    return s ? JSON.parse(s) : null;
  } catch { return null; }
}

async function sincronizarServidor(corretorNome, propriedades) {
  const res = await fetch(`${SERVIDOR}/propriedades/${INSTANCIA}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ corretor: corretorNome, propriedades }),
  });
  if (!res.ok) throw new Error(`Erro ${res.status}`);
  return await res.json();
}

const green = "#2d6a4f";
const greenLight = "#40916c";
const greenPale = "#d8f3dc";

export default function App() {
  const [properties, setProperties] = useState(() => carregarLocal() || initialProperties);
  const [corretorNome, setCorretorNome] = useState("João Silva");
  const [telefone, setTelefone] = useState("554796932487");
  const [editingProp, setEditingProp] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [copiado, setCopiado] = useState(null);
  const [syncStatus, setSyncStatus] = useState(null);
  const [serverStatus, setServerStatus] = useState("checking");

  useEffect(() => {
    fetch(`${SERVIDOR}/`)
      .then(r => r.json())
      .then(() => setServerStatus("online"))
      .catch(() => setServerStatus("offline"));
  }, []);

  function gerarLink(prop) {
    return `https://wa.me/${telefone}?text=${encodeURIComponent(`Oi, vi o anuncio da ${prop.nome} e quero saber mais.`)}`;
  }

  function copiarLink(prop) {
    navigator.clipboard.writeText(gerarLink(prop));
    setCopiado(prop.id);
    setTimeout(() => setCopiado(null), 2000);
  }

  function toggleLocalizacao(id) {
    const novas = properties.map(p => p.id === id ? { ...p, mostrarLocalizacao: !p.mostrarLocalizacao } : p);
    setProperties(novas);
    salvarLocal(novas);
  }

  function toggleAtiva(id) {
    const novas = properties.map(p => p.id === id ? { ...p, ativa: !p.ativa } : p);
    setProperties(novas);
    salvarLocal(novas);
  }

  async function saveProperty(prop) {
    let novas;
    if (prop.id) {
      novas = properties.map(p => p.id === prop.id ? prop : p);
    } else {
      const n = { ...prop, id: Date.now(), ativa: true, mostrarLocalizacao: true };
      novas = [...properties, n];
    }
    setProperties(novas);
    salvarLocal(novas);
    setEditingProp(null);
    setShowForm(false);

    setSyncStatus("syncing");
    try {
      await sincronizarServidor(corretorNome, novas);
      setSyncStatus("ok");
      setTimeout(() => setSyncStatus(null), 3000);
    } catch {
      setSyncStatus("erro");
      setTimeout(() => setSyncStatus(null), 4000);
    }
  }

  function deletarProp(id) {
    const novas = properties.filter(p => p.id !== id);
    setProperties(novas);
    salvarLocal(novas);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f0", fontFamily: "'Georgia','Times New Roman',serif" }}>
      {/* HEADER */}
      <header style={{ background: green, padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 2px 20px #0003" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: 32 }}>🌾</div>
          <div>
            <div style={{ color: "#fff", fontWeight: "bold", fontSize: 20 }}>SmartFazendas</div>
            <div style={{ color: greenPale, fontSize: 10, letterSpacing: 2, textTransform: "uppercase" }}>Painel do Corretor</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.1)", borderRadius: 20, padding: "5px 12px" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: serverStatus === "online" ? "#22c55e" : serverStatus === "offline" ? "#ef4444" : "#f59e0b" }} />
            <span style={{ color: "#fff", fontSize: 12, fontFamily: "sans-serif" }}>
              {serverStatus === "online" ? "WhatsApp conectado" : serverStatus === "offline" ? "Servidor offline" : "Verificando..."}
            </span>
          </div>
          {syncStatus && (
            <div style={{ background: syncStatus === "ok" ? "rgba(34,197,94,0.2)" : syncStatus === "erro" ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.1)", borderRadius: 20, padding: "5px 12px" }}>
              <span style={{ color: "#fff", fontSize: 12, fontFamily: "sans-serif" }}>
                {syncStatus === "syncing" ? "⏳ Sincronizando..." : syncStatus === "ok" ? "✅ WhatsApp atualizado!" : "❌ Erro ao sincronizar"}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* CONTEÚDO */}
      <div style={{ padding: "28px", maxWidth: 1050, margin: "0 auto" }}>
        {/* Config */}
        <div style={{ background: "#fff", borderRadius: 14, padding: "18px 24px", marginBottom: 24, border: "1px solid #e2e8f0", display: "flex", gap: 20, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label style={{ fontSize: 11, color: "#64748b", fontFamily: "sans-serif", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Nome do corretor</label>
            <input value={corretorNome} onChange={e => setCorretorNome(e.target.value)}
              style={{ border: "1.5px solid #e2e8f0", borderRadius: 8, padding: "7px 12px", fontSize: 14, fontFamily: "sans-serif", outline: "none", width: 200 }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label style={{ fontSize: 11, color: "#64748b", fontFamily: "sans-serif", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>WhatsApp (com DDI)</label>
            <input value={telefone} onChange={e => setTelefone(e.target.value.replace(/\D/g, ""))}
              style={{ border: "1.5px solid #e2e8f0", borderRadius: 8, padding: "7px 12px", fontSize: 14, fontFamily: "sans-serif", outline: "none", width: 180 }} />
          </div>
          <button onClick={() => { setEditingProp({ id: null, nome: "", tamanho: "", preco: "", pagamento: "", solo: "", infraestrutura: "", localizacao: "" }); setShowForm(true); }}
            style={{ background: green, color: "#fff", border: "none", borderRadius: 10, padding: "10px 20px", cursor: "pointer", fontSize: 14, fontFamily: "inherit", marginLeft: "auto" }}>
            + Nova Propriedade
          </button>
        </div>

        <div style={{ fontSize: 12, color: "#64748b", fontFamily: "sans-serif", marginBottom: 16 }}>
          {properties.length} propriedade(s) · Salvas no seu navegador · Sincronizadas com o WhatsApp ao salvar
        </div>

        {/* GRID */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(420px,1fr))", gap: 18 }}>
          {properties.map(p => (
            <div key={p.id} style={{ background: "#fff", borderRadius: 14, padding: 18, border: "1.5px solid #e2e8f0", opacity: p.ativa ? 1 : 0.55 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div style={{ fontSize: 17, fontWeight: "bold", color: green }}>{p.nome}</div>
                <span style={{ borderRadius: 6, padding: "2px 10px", fontSize: 11, fontFamily: "sans-serif", fontWeight: 600, background: p.ativa ? "#dcfce7" : "#f1f5f9", color: p.ativa ? "#16a34a" : "#64748b" }}>
                  {p.ativa ? "Ativo" : "Inativo"}
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
                {[["📐 Tamanho", p.tamanho], ["💰 Preço", p.preco], ["🌱 Solo", p.solo], ["🏗️ Infra", p.infraestrutura]].map(([l, v]) => (
                  <div key={l} style={{ display: "flex", gap: 8, fontSize: 13, fontFamily: "sans-serif" }}>
                    <span style={{ color: "#64748b", minWidth: 80 }}>{l}</span>
                    <span style={{ flex: 1, color: "#374151" }}>{v}</span>
                  </div>
                ))}
              </div>
              <div style={{ background: "#f8fafc", borderRadius: 10, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12, marginBottom: 10, border: "1px solid #e2e8f0" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: "bold", color: "#374151", fontFamily: "sans-serif" }}>Link Instagram</div>
                  <div style={{ fontSize: 11, color: "#94a3b8", fontFamily: "sans-serif", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{gerarLink(p)}</div>
                </div>
                <button onClick={() => copiarLink(p)} style={{ flexShrink: 0, border: "none", borderRadius: 8, padding: "7px 12px", cursor: "pointer", fontSize: 12, fontFamily: "sans-serif", fontWeight: 600, background: copiado === p.id ? "#dcfce7" : "#f1f5f9", color: copiado === p.id ? "#16a34a" : "#475569" }}>
                  {copiado === p.id ? "Copiado!" : "Copiar"}
                </button>
              </div>
              <div style={{ background: "#f8fafc", borderRadius: 10, padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, border: "1px solid #e2e8f0" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: "bold", color: "#374151", fontFamily: "sans-serif" }}>Localização no chat</div>
                  <div style={{ fontSize: 11, color: "#64748b", fontFamily: "sans-serif", marginTop: 2 }}>{p.mostrarLocalizacao ? "Visível para clientes" : "Oculto — só em visita agendada"}</div>
                </div>
                <button onClick={() => toggleLocalizacao(p.id)} style={{ width: 48, height: 26, borderRadius: 13, border: "none", cursor: "pointer", position: "relative", background: p.mostrarLocalizacao ? "#22c55e" : "#94a3b8" }}>
                  <div style={{ position: "absolute", top: 3, width: 20, height: 20, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 4px #0003", transition: "transform .3s", transform: p.mostrarLocalizacao ? "translateX(22px)" : "translateX(2px)" }} />
                </button>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => { setEditingProp({ ...p }); setShowForm(true); }} style={{ flex: 1, background: "#f1f5f9", border: "none", borderRadius: 8, padding: 8, cursor: "pointer", fontSize: 12, fontFamily: "sans-serif", color: "#475569" }}>Editar</button>
                <button onClick={() => toggleAtiva(p.id)} style={{ flex: 1, background: "#fef3c7", border: "none", borderRadius: 8, padding: 8, cursor: "pointer", fontSize: 12, fontFamily: "sans-serif", color: "#92400e" }}>{p.ativa ? "Pausar" : "Ativar"}</button>
                <button onClick={() => deletarProp(p.id)} style={{ flex: 1, background: "#fef2f2", border: "none", borderRadius: 8, padding: 8, cursor: "pointer", fontSize: 12, fontFamily: "sans-serif", color: "#dc2626" }}>Deletar</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL */}
      {showForm && editingProp && (
        <div style={{ position: "fixed", inset: 0, background: "#0006", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={() => setShowForm(false)}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 28, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px #0004" }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: "0 0 20px", color: green, fontSize: 20 }}>{editingProp.id ? "Editar Propriedade" : "Nova Propriedade"}</h3>
            {[
              ["nome", "Nome da Propriedade", "Ex: Fazenda Boa Vista"],
              ["tamanho", "Tamanho", "Ex: 320 hectares"],
              ["preco", "Preço", "Ex: R$ 4.800.000"],
              ["pagamento", "Formas de Pagamento", "Ex: À vista ou 60x"],
              ["solo", "Solo e Aptidão Agrícola", "Ex: Solo argiloso, apto para soja"],
              ["infraestrutura", "Infraestrutura", "Ex: Casa sede, represa, energia elétrica"],
              ["localizacao", "Localização e Acesso", "Ex: Rondonópolis-MT, 45 km da cidade"],
            ].map(([field, label, ph]) => (
              <div key={field} style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12, color: "#64748b", fontFamily: "sans-serif", marginBottom: 4, fontWeight: 600 }}>{label}</label>
                <textarea rows={field === "solo" || field === "infraestrutura" ? 2 : 1}
                  value={editingProp[field] || ""} placeholder={ph}
                  onChange={e => setEditingProp(prev => ({ ...prev, [field]: e.target.value }))}
                  style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 8, padding: "9px 12px", fontSize: 13, fontFamily: "sans-serif", boxSizing: "border-box", resize: "vertical", outline: "none" }} />
              </div>
            ))}
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button onClick={() => setShowForm(false)} style={{ flex: 1, background: "#f1f5f9", border: "none", borderRadius: 10, padding: 11, cursor: "pointer", fontFamily: "inherit", fontSize: 14, color: "#64748b" }}>Cancelar</button>
              <button onClick={() => saveProperty(editingProp)} style={{ flex: 2, background: green, color: "#fff", border: "none", borderRadius: 10, padding: 11, cursor: "pointer", fontFamily: "inherit", fontSize: 14 }}>
                💾 Salvar e sincronizar WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}