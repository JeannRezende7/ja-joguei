import React, { useEffect, useState } from 'react';
import { MoreVertical, Plus, Share, Smartphone, X } from 'lucide-react';
import AppIcon from './AppIcon';
import { useInstallPrompt } from '../hooks/useInstallPrompt';

// Opção "Instalar app" do PWA.
// - Quando o navegador libera o convite (Chrome/Edge no Android e no
//   computador), o botão abre o convite nativo de instalação.
// - No iPhone/iPad o Safari não tem convite: mostramos o caminho do
//   Compartilhar → Adicionar à Tela de Início.
// - Sem convite em outras plataformas, mostramos o caminho pelo menu
//   do navegador.
// - Já instalado (aberto como app), a opção some.
// Instalar não escreve nada na conta: o cache fica só no aparelho e os
// jogos continuam salvos online, como já estavam.

const stepsFor = ({ isIOS, isAndroid }) => {
  if (isIOS) {
    return [
      { icon: Share, text: 'Toque em Compartilhar, na barra do Safari.' },
      { icon: Plus, text: 'Role a lista e toque em “Adicionar à Tela de Início”.' },
      { icon: Smartphone, text: 'Toque em “Adicionar”. O Diário de Jogos aparece na sua tela inicial, como um app.' }
    ];
  }
  if (isAndroid) {
    return [
      { icon: MoreVertical, text: 'Toque no menu ⋮ do Chrome, no canto superior.' },
      { icon: Smartphone, text: 'Toque em “Instalar app” ou “Adicionar à tela inicial”.' },
      { icon: Plus, text: 'Confirme em “Instalar”. O Diário de Jogos aparece na sua tela inicial, como um app.' }
    ];
  }
  return [
    { icon: Smartphone, text: 'Procure o ícone de instalar na barra de endereço do navegador.' },
    { icon: MoreVertical, text: 'Se não aparecer, abra o menu ⋮ e escolha “Instalar Diário de Jogos” ou “Salvar e compartilhar → Instalar”.' },
    { icon: Plus, text: 'Confirme em “Instalar”. Ele abre em janela própria, como um app.' }
  ];
};

const InstallInstructions = ({ platform, onClose }) => {
  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center sm:p-5" role="dialog" aria-modal="true" aria-label="Instalar o Diário de Jogos">
      <button className="absolute inset-0 w-full" style={{ background: 'var(--overlay)' }} onClick={onClose} aria-label="Fechar instruções de instalação" />
      <div className="relative w-full sm:max-w-md surface-raised rounded-b-none sm:rounded-b-2xl p-6 animate-slideUp">
        <button onClick={onClose} className="icon-button absolute top-4 right-4" aria-label="Fechar">
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-4 pr-10">
          <AppIcon size={56} />
          <div className="min-w-0">
            <h2 className="text-xl font-black leading-tight">Instalar o Diário de Jogos</h2>
            <p className="text-[13px] font-semibold mt-0.5" style={{ color: 'var(--muted)' }}>
              Abre direto da tela inicial, em tela cheia e bem rápido.
            </p>
          </div>
        </div>
        <ol className="mt-6 space-y-4">
          {stepsFor(platform).map(({ icon: Icon, text }, index) => (
            <li key={text} className="flex items-start gap-3">
              <span
                className="grid place-items-center w-9 h-9 rounded-full shrink-0"
                style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                aria-hidden="true"
              >
                <Icon className="w-4.5 h-4.5" />
              </span>
              <p className="text-sm font-semibold leading-relaxed pt-1.5">
                <span className="font-black" style={{ color: 'var(--accent)' }}>{index + 1}. </span>
                {text}
              </p>
            </li>
          ))}
        </ol>
        <p className="text-[13px] font-semibold mt-6 leading-relaxed" style={{ color: 'var(--muted)' }}>
          Não pesa no aparelho nem na sua conta: só o visual do app fica guardado
          no celular para abrir rápido, e seus jogos continuam salvos online.
        </p>
        <button onClick={onClose} className="btn-primary w-full py-3 text-sm mt-5">
          Entendi
        </button>
      </div>
    </div>
  );
};

// variant: 'icon' (botão discreto no cabeçalho, só quando há convite),
// 'menu' (item do menu de opções) ou 'button' (botão largo, no login).
const InstallApp = ({ variant = 'button', onClose }) => {
  const { canInstall, installed, isIOS, isAndroid, promptInstall } = useInstallPrompt();
  const [showInstructions, setShowInstructions] = useState(false);

  if (installed) return null;
  if (variant === 'icon' && !canInstall) return null;

  const closeInstructions = () => {
    setShowInstructions(false);
    if (onClose) onClose();
  };

  const handleClick = async () => {
    if (canInstall) {
      const outcome = await promptInstall();
      // Aceitou: a opção some sozinha. Recusou ou algo falhou:
      // mostramos o caminho manual, sem insistir com outro convite.
      if (outcome !== 'accepted') setShowInstructions(true);
      return;
    }
    setShowInstructions(true);
  };

  return (
    <>
      {variant === 'icon' && (
        <button
          onClick={handleClick}
          className="icon-button"
          aria-label="Instalar app"
          title="Instalar app"
        >
          <Smartphone className="w-5 h-5" />
        </button>
      )}
      {variant === 'menu' && (
        <button onClick={handleClick} className="menu-item">
          <Smartphone className="w-4 h-4" style={{ color: 'var(--muted)' }} /> Instalar app
        </button>
      )}
      {variant === 'button' && (
        <button
          onClick={handleClick}
          className="btn-secondary w-full py-3 flex items-center justify-center gap-2 text-sm"
        >
          <Smartphone className="w-4 h-4" /> Instalar app
        </button>
      )}
      {showInstructions && (
        <InstallInstructions platform={{ isIOS, isAndroid }} onClose={closeInstructions} />
      )}
    </>
  );
};

export default InstallApp;
