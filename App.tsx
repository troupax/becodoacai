
import React, { useState, useEffect } from 'react';
import { 
  User, 
  Phone, 
  MapPin, 
  ShoppingBag, 
  Check, 
  AlertCircle,
  ChefHat,
  Bike,
  Smartphone,
  Banknote,
  Instagram,
  Copy,
  ArrowRight,
  Share2
} from 'lucide-react';
import { Header } from './components/Header';
import { Section } from './components/Section';
import { SIZES, TOPPINGS_LEFT, TOPPINGS_RIGHT } from './constants';
import { CustomerInfo, OrderState } from './types';

const App: React.FC = () => {
  // State
  const [customer, setCustomer] = useState<CustomerInfo>({
    name: '',
    contact: '',
    type: 'local',
    address: ''
  });

  const [order, setOrder] = useState<OrderState>({
    size: 'M', // Default to Medium
    toppings: [],
    preference: null,
    observations: '',
    paymentMethod: 'mbway',
    changeFor: ''
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [mbwayCopied, setMbwayCopied] = useState(false);
  const [contactError, setContactError] = useState('');

  // Derived State
  const currentSize = SIZES.find(s => s.key === order.size) || SIZES[1];
  const remainingToppings = currentSize.limit - order.toppings.length;
  const isLimitReached = remainingToppings <= 0;

  // Effects
  useEffect(() => {
    // If user changes size to a smaller one, trim extra toppings
    if (order.toppings.length > currentSize.limit) {
      setOrder(prev => ({
        ...prev,
        toppings: prev.toppings.slice(0, currentSize.limit)
      }));
    }
  }, [order.size, currentSize.limit, order.toppings]);

  // Handlers
  const handleCustomerChange = (field: keyof CustomerInfo, value: string) => {
    if (field === 'contact') {
      // Remove non-digits and limit to 9 characters
      const rawValue = value.replace(/\D/g, '').slice(0, 9);
      
      // Auto-format as 9XX XXX XXX
      let formatted = rawValue;
      if (rawValue.length > 6) {
        formatted = `${rawValue.slice(0, 3)} ${rawValue.slice(3, 6)} ${rawValue.slice(6)}`;
      } else if (rawValue.length > 3) {
        formatted = `${rawValue.slice(0, 3)} ${rawValue.slice(3)}`;
      }

      setCustomer(prev => ({ ...prev, contact: formatted }));
      
      // Clear error if user is typing
      if (contactError) setContactError('');
    } else {
      setCustomer(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleContactBlur = () => {
    const cleanContact = customer.contact.replace(/\D/g, '');
    if (cleanContact.length > 0) {
      // Strict validation for Portuguese mobile numbers (9 digits, starts with 9)
      if (!/^9\d{8}$/.test(cleanContact)) {
        setContactError('Número inválido (deve começar por 9 e ter 9 dígitos)');
      }
    }
  };

  const handleToppingToggle = (topping: string) => {
    setOrder(prev => {
      const isSelected = prev.toppings.includes(topping);
      
      if (isSelected) {
        return { ...prev, toppings: prev.toppings.filter(t => t !== topping) };
      } else {
        if (prev.toppings.length >= currentSize.limit) return prev; // Prevent adding if limit reached
        return { ...prev, toppings: [...prev.toppings, topping] };
      }
    });
  };

  const handleCopyMBWay = () => {
    navigator.clipboard.writeText("937642020");
    setMbwayCopied(true);
    setTimeout(() => setMbwayCopied(false), 2000);
    
    // Attempt to open MBWay app after a short delay to allow visual feedback
    setTimeout(() => {
        window.location.href = "mbway://";
    }, 500);
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(val);

  const generateOrderText = () => {
    let typeLabel = 'Local';
    if (customer.type === 'takeaway') typeLabel = 'Take Away';
    if (customer.type === 'delivery') typeLabel = 'Entrega ao Domicílio';

    // Address only shown for Delivery
    const addressLine = (customer.type === 'delivery' && customer.address) ? `\n📍 Endereço: ${customer.address}` : '';
    
    const toppingsList = order.toppings.length > 0 ? order.toppings.map(t => `• ${t}`).join('\n') : 'Sem acompanhamentos';
    
    let prefLabel = 'Sem preferência';
    if (order.preference === 'moreAcai') prefLabel = 'Mais Açaí';
    if (order.preference === 'moreToppings') prefLabel = 'Mais Complemento';
    
    const obsLine = order.observations ? `\n📝 Obs: ${order.observations}` : '';
    
    const paymentLabel = order.paymentMethod === 'mbway' ? 'MBWay' : 'Dinheiro';
    const changeLine = order.paymentMethod === 'money' && order.changeFor ? ` (Troco p/ ${order.changeFor})` : '';

    return `🟣 *NOVO PEDIDO - BECO DO AÇAÍ* 🟢

👤 *Cliente:* ${customer.name}
📞 *Contato:* ${customer.contact}
🏪 *Tipo:* ${typeLabel}${addressLine}

🥣 *Tamanho:* ${currentSize.label}
💰 *Valor:* ${formatCurrency(currentSize.price)}

✨ *Acompanhamentos:*
${toppingsList}

⚖️ *Preferência:* ${prefLabel}${obsLine}

💳 *Pagamento:* ${paymentLabel}${changeLine}
--------------------------------`;
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.error('Failed to copy:', err);
      return false;
    }
  };

  const handleShare = async () => {
    const orderText = generateOrderText();
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Pedido Beco do Açaí',
          text: orderText,
        });
      } catch (err) {
        console.log('Share failed:', err);
      }
    } else {
      await copyToClipboard(orderText);
      alert('Pedido copiado!');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation Logic
    if (!customer.name) {
      alert('Por favor, preencha seu nome.');
      return;
    }

    const cleanContact = customer.contact.replace(/\D/g, '');
    // Validates Portuguese mobile numbers: 9 digits, starts with 9
    const isValidPhone = /^9\d{8}$/.test(cleanContact);

    if (!isValidPhone) {
      setContactError('Número inválido (deve começar por 9 e ter 9 dígitos)');
      // Scroll to top to see error
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Require address only for Delivery
    if (customer.type === 'delivery' && !customer.address) {
      alert('Por favor, preencha o endereço de entrega.');
      return;
    }
    
    const text = generateOrderText();
    await copyToClipboard(text);
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Render Success / Instagram Dispatch View
  if (isSubmitted) {
    const orderText = generateOrderText();

    return (
      <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-lg w-full text-center border-t-8 border-brand-purple">
          
          <div className="w-20 h-20 bg-brand-green/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <Check className="w-10 h-10 text-brand-green" />
          </div>
          
          <h2 className="text-2xl font-bold text-brand-purple mb-2">Pedido Pronto!</h2>
          <p className="text-stone-600 mb-6">
            O resumo do seu pedido foi <span className="font-bold text-brand-green">copiado</span> para a área de transferência.
          </p>

          <div className="bg-stone-50 border-2 border-stone-200 rounded-xl p-4 mb-6 text-left relative group">
             <div className="absolute top-2 right-2">
                <button 
                  onClick={() => {
                    copyToClipboard(orderText);
                    alert('Copiado novamente!');
                  }}
                  className="p-2 bg-white rounded-lg shadow-sm text-stone-500 hover:text-brand-purple border border-stone-200 hover:border-brand-purple transition-colors"
                  title="Copiar novamente"
                >
                  <Copy className="w-4 h-4" />
                </button>
             </div>
             <p className="text-xs text-stone-400 font-bold uppercase mb-2 tracking-wider">Pré-visualização da mensagem:</p>
             <pre className="text-xs sm:text-sm text-stone-700 whitespace-pre-wrap font-mono bg-white p-3 rounded-lg border border-stone-100 shadow-inner">
               {orderText}
             </pre>
          </div>

          <div className="space-y-3 mb-8">
             <p className="text-sm font-bold text-stone-800 uppercase tracking-wide mb-2">
               Agora, envie para:
             </p>
             
             <a 
               href="https://ig.me/m/becodoacaioriginaldobrasil" 
               target="_blank" 
               rel="noopener noreferrer"
               className="flex items-center justify-between w-full p-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200 group"
             >
                <div className="flex items-center">
                   <Instagram className="w-6 h-6 mr-3" />
                   <div className="text-left">
                      <p className="font-bold text-sm leading-tight">Enviar para</p>
                      <p className="text-xs opacity-90">@becodoacaioriginaldobrasil</p>
                   </div>
                </div>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
             </a>

             <button 
               onClick={handleShare}
               className="flex items-center justify-between w-full p-4 bg-white text-stone-800 border-2 border-stone-200 rounded-xl shadow-sm hover:shadow-md hover:border-brand-purple hover:text-brand-purple transition-all duration-200 group"
             >
                <div className="flex items-center">
                   <Share2 className="w-6 h-6 mr-3 text-stone-400 group-hover:text-brand-purple transition-colors" />
                   <div className="text-left">
                      <p className="font-bold text-sm leading-tight">Partilhar Pedido</p>
                      <p className="text-xs text-stone-500 group-hover:text-brand-purple/70">WhatsApp, Mensagens, etc.</p>
                   </div>
                </div>
                <ArrowRight className="w-5 h-5 text-stone-300 group-hover:text-brand-purple group-hover:translate-x-1 transition-all" />
             </button>
          </div>

          <div className="text-xs text-stone-400 mb-6">
            * Ao clicar, o Instagram abrirá. Cole a mensagem (Segure na caixa de texto e clique em Colar) para enviar.
          </div>

          <button 
            onClick={() => {
                setIsSubmitted(false);
                setOrder({ size: 'M', toppings: [], preference: null, observations: '', paymentMethod: 'mbway', changeFor: '' });
                setCustomer(prev => ({...prev, address: ''}));
            }}
            className="w-full py-3 bg-stone-200 text-stone-600 rounded-lg font-bold hover:bg-stone-300 transition-colors text-sm"
          >
            Fazer Novo Pedido
          </button>
        </div>

        <div className="mt-8 text-center opacity-50 hover:opacity-100 transition-opacity pb-4">
             <p className="text-[10px] sm:text-xs text-stone-500 font-medium uppercase tracking-widest">
               Criado por <span className="font-bold text-brand-purple">Tiago "troupax" Cardoso</span>
             </p>
        </div>
      </div>
    );
  }

  // Render Main Form
  return (
    <div className="min-h-screen bg-stone-100 font-sans pb-28">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-6 sm:py-10 space-y-8">
        <form onSubmit={handleSubmit}>
          
          {/* --- Customer Info Section --- */}
          <Section title="Seus Dados" className="border-t-4 border-t-brand-purple">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-stone-700 uppercase ml-1 tracking-wide">Nome</label>
                <div className="relative group">
                  <User className="absolute left-3 top-3.5 text-stone-400 group-focus-within:text-brand-purple transition-colors w-5 h-5" />
                  <input 
                    type="text" 
                    required
                    placeholder="Seu nome completo"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-stone-200 focus:ring-4 focus:ring-brand-purple/20 focus:border-brand-purple outline-none transition-all bg-stone-50 focus:bg-white text-stone-800 font-medium"
                    value={customer.name}
                    onChange={(e) => handleCustomerChange('name', e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-stone-700 uppercase ml-1 tracking-wide">Contato</label>
                <div className="relative group">
                  <Phone className={`absolute left-3 top-3.5 transition-colors w-5 h-5 ${contactError ? 'text-red-500' : 'text-stone-400 group-focus-within:text-brand-purple'}`} />
                  <input 
                    type="tel" 
                    required
                    placeholder="9XX XXX XXX"
                    maxLength={11}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 outline-none transition-all bg-stone-50 focus:bg-white text-stone-800 font-medium ${contactError ? 'border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-200' : 'border-stone-200 focus:ring-4 focus:ring-brand-purple/20 focus:border-brand-purple'}`}
                    value={customer.contact}
                    onChange={(e) => handleCustomerChange('contact', e.target.value)}
                    onBlur={handleContactBlur}
                  />
                </div>
                {contactError && (
                  <div className="flex items-center text-red-500 text-xs font-bold ml-1 mt-1 animate-in slide-in-from-top-1">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    {contactError}
                  </div>
                )}
              </div>

              <div className="md:col-span-2 pt-2">
                <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4">
                   <label className={`cursor-pointer p-2 sm:p-4 rounded-xl border-2 flex flex-col sm:flex-row items-center justify-center transition-all duration-200 select-none ${customer.type === 'local' ? 'border-brand-purple bg-purple-50 text-brand-purple font-bold shadow-md' : 'border-stone-200 hover:border-brand-purple/30 hover:bg-white bg-stone-50 text-stone-600'}`}>
                      <input 
                        type="radio" 
                        name="type" 
                        className="hidden" 
                        checked={customer.type === 'local'} 
                        onChange={() => handleCustomerChange('type', 'local')}
                      />
                      <ChefHat className={`w-5 h-5 mb-1 sm:mb-0 sm:mr-2 ${customer.type === 'local' ? 'text-brand-purple' : 'text-stone-400'}`} />
                      <span className="text-xs sm:text-base">Local</span>
                   </label>
                   <label className={`cursor-pointer p-2 sm:p-4 rounded-xl border-2 flex flex-col sm:flex-row items-center justify-center transition-all duration-200 select-none ${customer.type === 'takeaway' ? 'border-brand-purple bg-purple-50 text-brand-purple font-bold shadow-md' : 'border-stone-200 hover:border-brand-purple/30 hover:bg-white bg-stone-50 text-stone-600'}`}>
                      <input 
                        type="radio" 
                        name="type" 
                        className="hidden" 
                        checked={customer.type === 'takeaway'} 
                        onChange={() => handleCustomerChange('type', 'takeaway')}
                      />
                      <ShoppingBag className={`w-5 h-5 mb-1 sm:mb-0 sm:mr-2 ${customer.type === 'takeaway' ? 'text-brand-purple' : 'text-stone-400'}`} />
                      <span className="text-xs sm:text-base">Take Away</span>
                   </label>
                   <label className={`cursor-pointer p-2 sm:p-4 rounded-xl border-2 flex flex-col sm:flex-row items-center justify-center transition-all duration-200 select-none ${customer.type === 'delivery' ? 'border-brand-purple bg-purple-50 text-brand-purple font-bold shadow-md' : 'border-stone-200 hover:border-brand-purple/30 hover:bg-white bg-stone-50 text-stone-600'}`}>
                      <input 
                        type="radio" 
                        name="type" 
                        className="hidden" 
                        checked={customer.type === 'delivery'} 
                        onChange={() => handleCustomerChange('type', 'delivery')}
                      />
                      <Bike className={`w-5 h-5 mb-1 sm:mb-0 sm:mr-2 ${customer.type === 'delivery' ? 'text-brand-purple' : 'text-stone-400'}`} />
                      <span className="text-xs sm:text-base">Entrega</span>
                   </label>
                </div>

                {/* Address Field - Only for Delivery */}
                <div className={`transition-all duration-300 overflow-hidden ${customer.type === 'delivery' ? 'max-h-40 opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'}`}>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-stone-700 uppercase ml-1 tracking-wide">Endereço de Entrega</label>
                        <div className="relative group">
                        <MapPin className="absolute left-3 top-3.5 text-stone-400 group-focus-within:text-brand-green transition-colors w-5 h-5" />
                        <input 
                            type="text" 
                            placeholder="Rua, Número, Complemento..."
                            className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-stone-200 focus:ring-4 focus:ring-brand-green/20 focus:border-brand-green outline-none transition-all bg-stone-50 focus:bg-white text-stone-800 font-medium"
                            value={customer.address}
                            onChange={(e) => handleCustomerChange('address', e.target.value)}
                        />
                        </div>
                    </div>
                </div>
              </div>
            </div>
          </Section>

          {/* --- Size Section --- */}
          <Section title="Escolha o Tamanho">
             <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {SIZES.map((s) => {
                  const isSelected = order.size === s.key;
                  return (
                    <div 
                      key={s.key}
                      onClick={() => setOrder(prev => ({ ...prev, size: s.key }))}
                      className={`cursor-pointer relative rounded-2xl border-2 p-4 text-center transition-all duration-200 ease-spring select-none group
                        ${isSelected 
                          ? 'border-brand-purple bg-white shadow-xl shadow-purple-100 transform -translate-y-1 scale-105 ring-2 ring-brand-yellow ring-offset-2 z-10' 
                          : 'border-stone-200 bg-white hover:border-brand-purple/40 hover:bg-purple-50/30 hover:-translate-y-1 hover:shadow-md active:scale-95 active:bg-stone-100'
                        }
                      `}
                    >
                        {isSelected && (
                            <div className="absolute -top-3 -right-3 bg-brand-yellow text-brand-purple border-2 border-white rounded-full p-1.5 shadow-lg animate-bounce z-20">
                                <Check className="w-4 h-4 stroke-[4]" />
                            </div>
                        )}
                        
                        <div className={`text-3xl font-black mb-1 tracking-tight transition-colors ${isSelected ? 'text-brand-purple' : 'text-stone-400 group-hover:text-brand-purpleLight'}`}>
                            {s.label}
                        </div>
                        
                        <div className={`text-lg font-bold transition-colors ${isSelected ? 'text-stone-900' : 'text-stone-600'}`}>
                            {formatCurrency(s.price)}
                        </div>
                        
                        <div className={`text-xs mt-3 pt-3 border-t font-medium transition-colors ${isSelected ? 'border-brand-purple/10 text-brand-purple' : 'border-stone-100 text-stone-400'}`}>
                            {s.description}
                        </div>
                    </div>
                  );
                })}
             </div>
          </Section>

          {/* --- Toppings Section --- */}
          <Section title="Acompanhamentos" color="purple">
            <div className={`mb-6 flex items-center justify-between px-4 py-3 rounded-xl border transition-colors duration-300 ${isLimitReached ? 'bg-brand-green/10 border-brand-green/30 text-brand-green' : 'bg-brand-yellow/20 border-brand-yellow/50 text-yellow-900'}`}>
               <div className="flex items-center">
                 <AlertCircle className={`w-5 h-5 mr-2 ${isLimitReached ? 'text-brand-green' : 'text-yellow-700'}`} />
                 <span className="font-bold text-sm">Limite: <span className="text-base">{currentSize.limit}</span> itens</span>
               </div>
               <div className={`text-xs font-bold px-3 py-1.5 rounded-full shadow-sm uppercase tracking-wider ${isLimitReached ? 'bg-brand-green text-white' : 'bg-white text-yellow-800 border border-yellow-200'}`}>
                 {order.toppings.length} / {currentSize.limit}
               </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
                <div className="space-y-2">
                    {TOPPINGS_LEFT.map(t => (
                        <ToppingCheckbox 
                           key={t} 
                           label={t} 
                           checked={order.toppings.includes(t)}
                           disabled={isLimitReached && !order.toppings.includes(t)}
                           onChange={() => handleToppingToggle(t)}
                        />
                    ))}
                </div>
                <div className="space-y-2">
                    {TOPPINGS_RIGHT.map(t => (
                        <ToppingCheckbox 
                           key={t} 
                           label={t} 
                           checked={order.toppings.includes(t)}
                           disabled={isLimitReached && !order.toppings.includes(t)}
                           onChange={() => handleToppingToggle(t)}
                        />
                    ))}
                </div>
            </div>
          </Section>

          {/* --- Preferences & Obs --- */}
          <Section title="Preferência & OBS" color="green">
              <div className="space-y-3 mb-6">
                 <PreferenceOption 
                   label="Mais Açaí e menos complemento" 
                   selected={order.preference === 'moreAcai'}
                   onClick={() => setOrder(prev => ({ ...prev, preference: 'moreAcai' }))}
                 />
                 <PreferenceOption 
                   label="Mais Complemento e menos açaí" 
                   selected={order.preference === 'moreToppings'}
                   onClick={() => setOrder(prev => ({ ...prev, preference: 'moreToppings' }))}
                 />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-stone-700 uppercase ml-1 tracking-wide">Observações</label>
                <div className="relative">
                    <textarea 
                        className="w-full rounded-xl border-2 border-stone-200 p-4 focus:ring-4 focus:ring-brand-green/20 focus:border-brand-green outline-none min-h-[120px] bg-stone-50 focus:bg-white transition-all text-stone-800 font-medium resize-y"
                        placeholder="Ex: Sem leite condensado, caprichar na paçoca..."
                        value={order.observations}
                        onChange={(e) => setOrder(prev => ({ ...prev, observations: e.target.value }))}
                    />
                    <div className="absolute bottom-3 right-3 pointer-events-none text-stone-300">
                        <ChefHat className="w-5 h-5" />
                    </div>
                </div>
              </div>
          </Section>

          {/* --- Payment Section --- */}
          <Section title="Forma de Pagamento" color="purple">
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                 <PaymentOption 
                     label="MBWay" 
                     icon={Smartphone}
                     selected={order.paymentMethod === 'mbway'}
                     onClick={() => setOrder(prev => ({ ...prev, paymentMethod: 'mbway' }))}
                 />
                 <PaymentOption 
                     label="Dinheiro" 
                     icon={Banknote}
                     selected={order.paymentMethod === 'money'}
                     onClick={() => setOrder(prev => ({ ...prev, paymentMethod: 'money' }))}
                 />
             </div>

             {order.paymentMethod === 'mbway' && (
                 <div className="bg-stone-50 border-2 border-stone-200 rounded-xl p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                     <div className="bg-brand-purple p-2.5 rounded-xl text-white shadow-md flex-shrink-0">
                         <Smartphone className="w-6 h-6" />
                     </div>
                     <div className="w-full">
                         <p className="text-sm font-bold text-stone-800 uppercase tracking-wide mb-1">Pagamento MBWay</p>
                         <p className="text-stone-600 text-sm mb-2">Envie o valor total para o número:</p>
                         
                         <button
                            type="button"
                            onClick={handleCopyMBWay}
                            className="relative group flex items-center space-x-3 bg-white border-2 border-brand-purple/30 hover:border-brand-purple hover:bg-purple-50 py-3 px-5 rounded-xl shadow-sm transition-all duration-200 w-full sm:w-auto active:scale-95"
                         >
                            <span className="text-2xl sm:text-3xl font-black text-brand-purple tracking-widest">
                                937 642 020
                            </span>
                            <div className="p-2 bg-stone-100 rounded-lg group-hover:bg-white transition-colors">
                                {mbwayCopied ? (
                                    <Check className="w-5 h-5 text-green-600" />
                                ) : (
                                    <Copy className="w-5 h-5 text-brand-purple/60 group-hover:text-brand-purple" />
                                )}
                            </div>
                            
                            {/* Floating tooltip for feedback */}
                            <span className={`absolute -top-8 left-1/2 transform -translate-x-1/2 bg-stone-800 text-white text-xs font-bold py-1 px-3 rounded-full transition-all duration-200 ${mbwayCopied ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'}`}>
                                Copiado!
                            </span>
                         </button>

                         <p className="text-xs text-stone-500 mt-2 font-medium flex items-center">
                            <span className="w-1.5 h-1.5 bg-brand-purple rounded-full mr-2"></span>
                            Toque para copiar e abrir MBWay
                         </p>

                         <p className="text-xs text-red-500 mt-2 font-bold uppercase tracking-wide">*Pagamento obrigatório para confirmação.</p>
                     </div>
                 </div>
             )}

             {order.paymentMethod === 'money' && (
                 <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                      <label className="text-sm font-bold text-stone-700 uppercase ml-1 tracking-wide">Precisa de troco?</label>
                      <div className="relative group">
                          <Banknote className="absolute left-3 top-3.5 text-stone-400 group-focus-within:text-brand-green transition-colors w-5 h-5" />
                          <input 
                              type="text" 
                              placeholder="Ex: Troco para 20€ (Opcional)"
                              className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-stone-200 focus:ring-4 focus:ring-brand-green/20 focus:border-brand-green outline-none transition-all bg-stone-50 focus:bg-white text-stone-800 font-medium placeholder:text-stone-400"
                              value={order.changeFor}
                              onChange={(e) => setOrder(prev => ({ ...prev, changeFor: e.target.value }))}
                          />
                      </div>
                 </div>
             )}
          </Section>

          <div className="text-center py-6 mt-4 opacity-50 hover:opacity-100 transition-opacity">
             <p className="text-[10px] sm:text-xs text-stone-500 font-medium uppercase tracking-widest">
               Criado por <span className="font-bold text-brand-purple">Tiago "troupax" Cardoso</span>
             </p>
          </div>

          {/* --- Submit / Summary Footer --- */}
          <div className="fixed bottom-0 left-0 w-full bg-white/95 backdrop-blur-md border-t border-stone-200 shadow-[0_-5px_25px_rgba(0,0,0,0.1)] p-4 z-50">
              <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
                  <div className="flex flex-col pl-2">
                      <span className="text-[10px] sm:text-xs text-stone-500 uppercase font-bold tracking-widest">Total Estimado</span>
                      <span className="text-2xl sm:text-3xl font-black text-brand-purple leading-none">{formatCurrency(currentSize.price)}</span>
                  </div>
                  <button 
                    type="submit"
                    className="bg-brand-green hover:bg-green-700 text-white font-bold py-3 sm:py-4 px-8 sm:px-10 rounded-full shadow-lg shadow-green-700/20 transform hover:-translate-y-1 active:scale-95 transition-all flex items-center text-lg"
                  >
                      <span className="hidden sm:inline mr-2">Finalizar e</span> 
                      <span>Enviar</span>
                      <Instagram className="ml-2 w-6 h-6" />
                  </button>
              </div>
          </div>

        </form>
      </main>
    </div>
  );
};

// Helper Components
const ToppingCheckbox: React.FC<{ label: string; checked: boolean; disabled: boolean; onChange: () => void }> = ({ label, checked, disabled, onChange }) => (
  <label className={`flex items-center p-3 rounded-xl cursor-pointer transition-all duration-200 border select-none group ${
    checked 
        ? 'bg-brand-purple/5 border-brand-purple/30 shadow-sm' 
        : disabled 
            ? 'opacity-40 cursor-not-allowed border-transparent bg-transparent' 
            : 'hover:bg-stone-50 border-transparent hover:border-stone-200'
  }`}>
    <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center mr-3 transition-all duration-200 ${
        checked 
            ? 'bg-brand-purple border-brand-purple scale-110' 
            : 'border-stone-300 bg-white group-hover:border-brand-purple/40'
    }`}>
      {checked && <Check className="w-4 h-4 text-white stroke-[3]" />}
    </div>
    <input type="checkbox" className="hidden" checked={checked} onChange={onChange} disabled={disabled} />
    <span className={`text-sm sm:text-base font-medium ${checked ? 'text-brand-purple' : 'text-stone-600'}`}>{label}</span>
  </label>
);

const PreferenceOption: React.FC<{ label: string; selected: boolean; onClick: () => void }> = ({ label, selected, onClick }) => (
  <div 
    onClick={onClick}
    className={`cursor-pointer p-4 rounded-xl border-2 flex items-center transition-all duration-200 select-none ${
        selected 
            ? 'border-brand-green bg-brand-green/5 shadow-sm ring-1 ring-brand-green/20' 
            : 'border-stone-200 hover:border-brand-green/40 hover:bg-stone-50'
    }`}
  >
    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 transition-colors ${selected ? 'border-brand-green' : 'border-stone-300'}`}>
       {selected && <div className="w-3 h-3 rounded-full bg-brand-green shadow-sm" />}
    </div>
    <span className={`font-medium text-sm sm:text-base ${selected ? 'text-brand-green' : 'text-stone-600'}`}>{label}</span>
  </div>
);

const PaymentOption: React.FC<{ label: string; icon: any; selected: boolean; onClick: () => void }> = ({ label, icon: Icon, selected, onClick }) => (
  <div 
    onClick={onClick}
    className={`cursor-pointer p-4 rounded-xl border-2 flex items-center justify-center flex-col sm:flex-row sm:justify-start transition-all duration-200 select-none h-full ${
        selected 
            ? 'border-brand-green bg-green-50 text-brand-green shadow-md transform scale-[1.02]' 
            : 'border-stone-200 hover:border-brand-green/40 hover:bg-stone-50 text-stone-600'
    }`}
  >
    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 sm:mb-0 sm:mr-3 transition-colors ${
        selected ? 'bg-brand-green text-white' : 'bg-stone-100 text-stone-400'
    }`}>
       <Icon className="w-5 h-5" />
    </div>
    <span className={`font-bold text-base ${selected ? 'text-brand-green' : 'text-stone-600'}`}>{label}</span>
  </div>
);

export default App;
