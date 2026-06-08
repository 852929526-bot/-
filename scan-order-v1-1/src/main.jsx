import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Bot,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ClipboardList,
  CreditCard,
  Gift,
  Home,
  Minus,
  Package,
  Plus,
  Printer,
  QrCode,
  ReceiptText,
  Search,
  ShoppingCart,
  Star,
  Store,
  TicketPercent,
  UserRound,
  WalletCards
} from "lucide-react";
import "./styles.css";

const tableNo = "12号桌";

const categories = ["推荐", "烤串", "荤菜", "素菜", "酒水", "主食", "小吃"];

const menuItems = [
  { id: "mutton", name: "羊肉串", price: 3, unit: "串", category: "烤串", image: "🥩", sold: 568 },
  { id: "beer", name: "青岛啤酒", price: 8, unit: "瓶", category: "酒水", image: "🍺", sold: 432 },
  { id: "chicken", name: "鸡翅", price: 8, unit: "个", category: "荤菜", image: "🍗", sold: 256 },
  { id: "leek", name: "烤韭菜", price: 6, unit: "份", category: "素菜", image: "🥬", sold: 298 },
  { id: "eggplant", name: "烤茄子", price: 6, unit: "份", category: "素菜", image: "🍆", sold: 198 },
  { id: "beef", name: "牛肉串", price: 4, unit: "串", category: "烤串", image: "🍢", sold: 334 },
  { id: "noodle", name: "招牌拌面", price: 16, unit: "碗", category: "主食", image: "🍜", sold: 96 }
];

const baseOrders = [
  {
    id: "202506080001",
    table: "12号桌",
    time: "06-08 19:30",
    status: "已支付",
    items: [
      { ...menuItems[0], qty: 10 },
      { ...menuItems[1], qty: 12 },
      { ...menuItems[3], qty: 1 }
    ],
    refundItems: [],
    printed: true,
    member: "188****5678"
  },
  {
    id: "202506080002",
    table: "8号桌",
    time: "06-08 19:28",
    status: "已支付",
    items: [
      { ...menuItems[2], qty: 8 },
      { ...menuItems[5], qty: 6 }
    ],
    refundItems: [],
    printed: true,
    member: "159****8888"
  },
  {
    id: "202506080003",
    table: "5号桌",
    time: "06-08 19:25",
    status: "部分退款",
    items: [
      { ...menuItems[1], qty: 12 },
      { ...menuItems[0], qty: 10 },
      { ...menuItems[3], qty: 1 }
    ],
    refundItems: [{ id: "beer", qty: 2 }],
    printed: true,
    member: "138****9999"
  }
];

const membersSeed = [
  { phone: "188****5678", name: "小李", points: 532, spent: 1256, records: ["06-08 消费 +13积分", "06-01 兑换 -50积分"] },
  { phone: "159****8888", name: "小张", points: 896, spent: 1880, records: ["06-07 消费 +19积分"] },
  { phone: "138****9999", name: "小赵", points: 1785, spent: 3560, records: ["06-06 消费 +21积分", "06-05 消费 +88积分"] }
];

const couponsSeed = [
  { id: 1, title: "满100减10元券", type: "优惠券", period: "2025-06-01 - 2025-06-30", enabled: true },
  { id: 2, title: "啤酒买一送一券", type: "商品券", period: "2025-06-01 - 2025-06-30", enabled: true },
  { id: 3, title: "积分兑换烤串券", type: "积分兑换", period: "2025-06-08 - 2025-07-08", enabled: false }
];

function money(value) {
  return `¥${value.toFixed(2).replace(".00", "")}`;
}

function orderTotal(order) {
  return order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function refundTotal(order) {
  return order.refundItems.reduce((sum, refund) => {
    const item = order.items.find((it) => it.id === refund.id);
    return sum + (item ? item.price * refund.qty : 0);
  }, 0);
}

function pointsFor(amount) {
  return Math.floor(amount / 10);
}

function App() {
  const [route, setRoute] = useState("scan");
  const [activeCategory, setActiveCategory] = useState("推荐");
  const [cart, setCart] = useState({});
  const [orders, setOrders] = useState(baseOrders);
  const [currentOrderId, setCurrentOrderId] = useState(baseOrders[0].id);
  const [members, setMembers] = useState(membersSeed);
  const [refundDraft, setRefundDraft] = useState({});
  const [toast, setToast] = useState("模拟自动打印已就绪");

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => ({ ...menuItems.find((item) => item.id === id), qty }))
        .filter((item) => item.qty > 0),
    [cart]
  );

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const currentOrder = orders.find((order) => order.id === currentOrderId) || orders[0];

  function navigate(next) {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addToCart(id, delta) {
    setCart((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
  }

  function submitPaidOrder() {
    const nextOrder = {
      id: `20250608${String(orders.length + 1).padStart(4, "0")}`,
      table: tableNo,
      time: "06-08 19:45",
      status: "已支付",
      items: cartItems,
      refundItems: [],
      printed: true,
      member: "188****5678"
    };
    const gained = pointsFor(orderTotal(nextOrder));
    setOrders((prev) => [nextOrder, ...prev]);
    setMembers((prev) =>
      prev.map((member) =>
        member.phone === nextOrder.member
          ? {
              ...member,
              points: member.points + gained,
              spent: member.spent + orderTotal(nextOrder),
              records: [`06-08 消费 +${gained}积分`, ...member.records]
            }
          : member
      )
    );
    setCurrentOrderId(nextOrder.id);
    setToast(`${nextOrder.table} 订单已生成，模拟打印小票完成`);
    setCart({});
    navigate("paySuccess");
  }

  function startRefund(order) {
    setCurrentOrderId(order.id);
    setRefundDraft({});
    navigate("refund");
  }

  function confirmRefund() {
    const nextRefunds = Object.entries(refundDraft)
      .map(([id, qty]) => ({ id, qty }))
      .filter((item) => item.qty > 0);
    if (!nextRefunds.length) return;
    setOrders((prev) =>
      prev.map((order) =>
        order.id === currentOrder.id ? { ...order, status: "部分退款", refundItems: nextRefunds } : order
      )
    );
    setToast(`退款 ${money(refundAmount)} 已确认，订单状态更新为部分退款`);
    navigate("adminOrderDetail");
  }

  const refundAmount = currentOrder
    ? Object.entries(refundDraft).reduce((sum, [id, qty]) => {
        const item = currentOrder.items.find((it) => it.id === id);
        return sum + (item ? item.price * qty : 0);
      }, 0)
    : 0;

  const commonProps = {
    route,
    navigate,
    cart,
    cartItems,
    cartTotal,
    addToCart,
    orders,
    currentOrder,
    setCurrentOrderId,
    activeCategory,
    setActiveCategory,
    members,
    refundDraft,
    setRefundDraft,
    startRefund,
    confirmRefund,
    submitPaidOrder,
    refundAmount,
    toast
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">扫码点餐系统 V1.1</p>
          <h1>小程序顾客端 + 商家管理后台</h1>
        </div>
        <div className="flow">扫码进入 → 点餐 → 支付 → 自动打印 → 订单管理 → 退款统计 → AI周报</div>
      </header>

      <main className="workspace">
        <CustomerFrame {...commonProps} />
        <AdminFrame {...commonProps} />
      </main>
    </div>
  );
}

function CustomerFrame(props) {
  const show =
    {
      scan: <ScanPage {...props} />,
      menu: <MenuPage {...props} />,
      cart: <CartPage {...props} />,
      submit: <SubmitPage {...props} />,
      pay: <PayPage {...props} />,
      paySuccess: <PaySuccessPage {...props} />,
      customerOrder: <CustomerOrderPage {...props} />
    }[props.route] || <MenuPage {...props} />;

  return (
    <section className="panel customer-panel">
      <SectionTitle color="orange" text="顾客端（小程序）" />
      <div className="phone-frame">{show}</div>
      <CustomerTabs navigate={props.navigate} />
    </section>
  );
}

function PhoneHeader({ title, back, onBack }) {
  return (
    <div className="phone-header">
      {back ? (
        <button className="icon-button" onClick={onBack} title="返回">
          <ChevronLeft size={18} />
        </button>
      ) : (
        <span />
      )}
      <strong>{title}</strong>
      <span className="mini-dot" />
    </div>
  );
}

function ScanPage({ navigate }) {
  return (
    <div className="phone-page scan-page">
      <PhoneHeader title="扫码进入" />
      <div className="store-name">XX烧烤店</div>
      <p>欢迎光临</p>
      <h2>{tableNo}</h2>
      <div className="table-illustration">
        <div className="chair left" />
        <div className="table-top"><QrCode size={52} /></div>
        <div className="chair right" />
      </div>
      <button className="primary wide" onClick={() => navigate("menu")}>开始点餐</button>
    </div>
  );
}

function MenuPage({ navigate, cart, addToCart, activeCategory, setActiveCategory, cartTotal }) {
  const list =
    activeCategory === "推荐" ? menuItems : menuItems.filter((item) => item.category === activeCategory);
  return (
    <div className="phone-page menu-page">
      <PhoneHeader title="菜单" />
      <div className="menu-layout">
        <aside className="category-list">
          {categories.map((category) => (
            <button
              key={category}
              className={category === activeCategory ? "active" : ""}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </aside>
        <div className="dish-list">
          {list.map((item) => (
            <DishRow key={item.id} item={item} qty={cart[item.id] || 0} addToCart={addToCart} />
          ))}
        </div>
      </div>
      <div className="cart-bar">
        <ShoppingCart size={20} />
        <strong>{money(cartTotal)}</strong>
        <button onClick={() => navigate("cart")}>去结算</button>
      </div>
    </div>
  );
}

function DishRow({ item, qty, addToCart }) {
  return (
    <div className="dish-row">
      <div className="dish-img">{item.image}</div>
      <div className="dish-info">
        <strong>{item.name}</strong>
        <span>{money(item.price)}/{item.unit}</span>
      </div>
      {qty > 0 && <span className="qty-text">x{qty}</span>}
      <button className="round-plus" onClick={() => addToCart(item.id, 1)} title="加入购物车">
        <Plus size={15} />
      </button>
    </div>
  );
}

function CartPage({ navigate, cartItems, cartTotal, addToCart }) {
  return (
    <div className="phone-page">
      <PhoneHeader title="购物车" back onBack={() => navigate("menu")} />
      <ListBlock>
        {cartItems.map((item) => (
          <div className="cart-item" key={item.id}>
            <div className="dish-img small">{item.image}</div>
            <div>
              <strong>{item.name}</strong>
              <span>{money(item.price)}/{item.unit}</span>
            </div>
            <Stepper value={item.qty} minus={() => addToCart(item.id, -1)} plus={() => addToCart(item.id, 1)} />
          </div>
        ))}
      </ListBlock>
      <div className="total-row"><span>合计</span><strong>{money(cartTotal)}</strong></div>
      <button className="primary wide" disabled={!cartItems.length} onClick={() => navigate("submit")}>去结算</button>
    </div>
  );
}

function SubmitPage({ navigate, cartItems, cartTotal }) {
  return (
    <div className="phone-page">
      <PhoneHeader title="提交订单" back onBack={() => navigate("cart")} />
      <InfoLine label="桌号" value={tableNo} />
      <label className="remark">
        <span>备注</span>
        <input placeholder="口味、忌口等要求" />
      </label>
      <ListBlock>
        {cartItems.map((item) => (
          <InfoLine key={item.id} label={`${item.name} x${item.qty}`} value={money(item.price * item.qty)} />
        ))}
      </ListBlock>
      <div className="total-row"><span>订单金额</span><strong>{money(cartTotal)}</strong></div>
      <button className="primary wide" onClick={() => navigate("pay")}>提交订单</button>
    </div>
  );
}

function PayPage({ cartTotal, submitPaidOrder }) {
  return (
    <div className="phone-page pay-page">
      <PhoneHeader title="微信支付" />
      <div className="store-name">XX烧烤店</div>
      <div className="pay-amount">{money(cartTotal)}</div>
      <p>{tableNo}</p>
      <button className="wechat-pay" onClick={submitPaidOrder}>立即支付</button>
      <div className="secure-line"><CheckCircle2 size={15} /> 微信安全支付保护中</div>
    </div>
  );
}

function PaySuccessPage({ navigate, currentOrder }) {
  const total = orderTotal(currentOrder);
  return (
    <div className="phone-page success-page">
      <PhoneHeader title="支付成功" />
      <CheckCircle2 className="success-icon" size={58} />
      <h2>支付成功</h2>
      <div className="pay-amount small-amount">{money(total)}</div>
      <p>{tableNo}</p>
      <div className="points-pill"><Star size={14} /> 积分 +{pointsFor(total)}</div>
      <button className="outline wide" onClick={() => navigate("customerOrder")}>查看订单</button>
      <button className="outline wide" onClick={() => navigate("scan")}>返回首页</button>
    </div>
  );
}

function CustomerOrderPage({ navigate, currentOrder }) {
  const total = orderTotal(currentOrder);
  return (
    <div className="phone-page">
      <PhoneHeader title="订单详情" back onBack={() => navigate("paySuccess")} />
      <InfoLine label="订单号" value={currentOrder.id} />
      <InfoLine label={currentOrder.table} value={currentOrder.status} status />
      <p className="muted">下单时间：{currentOrder.time}</p>
      <h3>商品明细</h3>
      <ListBlock>
        {currentOrder.items.map((item) => (
          <InfoLine key={item.id} label={`${item.name} x${item.qty}`} value={money(item.price * item.qty)} />
        ))}
      </ListBlock>
      <InfoLine label="合计" value={money(total)} strong />
      <div className="points-line">会员积分 +{pointsFor(total)}</div>
      <button className="outline wide" onClick={() => navigate("menu")}>再来一单</button>
    </div>
  );
}

function CustomerTabs({ navigate }) {
  return (
    <nav className="mobile-tabs">
      <button onClick={() => navigate("scan")}><Home size={17} />会员中心</button>
      <button onClick={() => navigate("customerOrder")}><ReceiptText size={17} />订单</button>
      <button onClick={() => navigate("menu")}><UserRound size={17} />我的</button>
    </nav>
  );
}

function AdminFrame(props) {
  const adminRoutes = ["adminHome", "adminOrders", "adminOrderDetail", "refund", "products", "members", "points", "marketing", "weekly"];
  const route = adminRoutes.includes(props.route) ? props.route : "adminHome";
  const content =
    {
      adminHome: <AdminHome {...props} />,
      adminOrders: <AdminOrders {...props} />,
      adminOrderDetail: <AdminOrderDetail {...props} />,
      refund: <RefundPage {...props} />,
      products: <ProductsPage />,
      members: <MembersPage members={props.members} />,
      points: <PointsPage />,
      marketing: <MarketingPage />,
      weekly: <WeeklyPage orders={props.orders} />
    }[route] || <AdminHome {...props} />;

  return (
    <section className="panel admin-panel">
      <SectionTitle color="green" text="商家端（管理后台）" />
      <div className="admin-layout">
        <AdminNav route={route} navigate={props.navigate} />
        <div className="admin-content">{content}</div>
      </div>
    </section>
  );
}

function AdminNav({ route, navigate }) {
  const items = [
    ["adminHome", Home, "首页"],
    ["adminOrders", ClipboardList, "订单管理"],
    ["products", Package, "商品管理"],
    ["members", UserRound, "会员管理"],
    ["points", Star, "积分规则"],
    ["marketing", TicketPercent, "营销活动"],
    ["weekly", Bot, "AI周报"]
  ];
  return (
    <aside className="admin-nav">
      {items.map(([key, Icon, label]) => (
        <button key={key} className={route === key ? "active" : ""} onClick={() => navigate(key)}>
          <Icon size={17} /> {label}
        </button>
      ))}
    </aside>
  );
}

function AdminHome({ orders, toast, navigate }) {
  const paidTotal = orders.reduce((sum, order) => sum + orderTotal(order) - refundTotal(order), 0);
  return (
    <div>
      <PageTitle icon={Store} title="首页 · 营业概览" action={<StatusBadge>{toast}</StatusBadge>} />
      <div className="metrics-grid">
        <Metric label="今日营业额(元)" value={money(paidTotal)} trend="+12.5%" />
        <Metric label="订单数" value={orders.length * 52} trend="+8.3%" />
        <Metric label="实收金额(元)" value={money(paidTotal - 376)} />
        <Metric label="退款金额(元)" value={money(orders.reduce((sum, order) => sum + refundTotal(order), 0))} danger />
      </div>
      <div className="chart-block">
        <h3>营业额趋势</h3>
        <div className="line-chart">
          {[12, 18, 25, 32, 48, 42, 64, 58, 78, 70].map((height, index) => (
            <span key={index} style={{ height: `${height}%` }} />
          ))}
        </div>
      </div>
      <button className="primary" onClick={() => navigate("adminOrders")}>查看订单管理</button>
    </div>
  );
}

function AdminOrders({ orders, setCurrentOrderId, navigate }) {
  return (
    <div>
      <PageTitle icon={ClipboardList} title="订单管理" />
      <div className="filters">
        {["全部", "待支付", "已支付", "部分退款", "已退款"].map((item, index) => (
          <button className={index === 0 ? "active" : ""} key={item}>{item}</button>
        ))}
        <label><Search size={15} /><input placeholder="桌号 / 订单号" /></label>
      </div>
      <div className="order-list">
        {orders.map((order) => (
          <button
            className="order-row"
            key={order.id}
            onClick={() => {
              setCurrentOrderId(order.id);
              navigate("adminOrderDetail");
            }}
          >
            <div>
              <strong>订单号：{order.id} ｜ {order.table}</strong>
              <span>{order.time} ｜ 共{order.items.reduce((sum, item) => sum + item.qty, 0)}件 ｜ 实收：{money(orderTotal(order) - refundTotal(order))}</span>
            </div>
            <StatusBadge warn={order.status === "部分退款"}>{order.status}</StatusBadge>
          </button>
        ))}
      </div>
    </div>
  );
}

function AdminOrderDetail({ currentOrder, startRefund, navigate }) {
  return (
    <div>
      <PageTitle
        icon={ReceiptText}
        title="订单详情"
        action={<StatusBadge warn={currentOrder.status === "部分退款"}>{currentOrder.status}</StatusBadge>}
      />
      <div className="detail-grid">
        <InfoCard title="基础信息">
          <InfoLine label="订单号" value={currentOrder.id} />
          <InfoLine label="桌号" value={currentOrder.table} />
          <InfoLine label="下单时间" value={currentOrder.time} />
          <InfoLine label="打印状态" value={currentOrder.printed ? "已自动打印" : "未打印"} />
        </InfoCard>
        <InfoCard title="商品明细">
          {currentOrder.items.map((item) => {
            const refund = currentOrder.refundItems.find((it) => it.id === item.id)?.qty || 0;
            return (
              <InfoLine
                key={item.id}
                label={`${item.name} x${item.qty}`}
                value={`${money(item.price * item.qty)}${refund ? ` ｜ 退${refund}` : ""}`}
              />
            );
          })}
          <InfoLine label="订单金额" value={money(orderTotal(currentOrder))} strong />
          <InfoLine label="退款金额" value={money(refundTotal(currentOrder))} strong danger />
          <InfoLine label="实收金额" value={money(orderTotal(currentOrder) - refundTotal(currentOrder))} strong />
        </InfoCard>
      </div>
      <div className="button-row">
        <button className="danger-button" onClick={() => startRefund(currentOrder)}>申请退款</button>
        <button className="outline" onClick={() => navigate("adminOrders")}><ChevronLeft size={16} /> 返回列表</button>
        <button className="outline"><Printer size={16} /> 打印小票</button>
      </div>
    </div>
  );
}

function RefundPage({ currentOrder, refundDraft, setRefundDraft, refundAmount, confirmRefund }) {
  return (
    <div>
      <PageTitle icon={WalletCards} title="申请退款" />
      <InfoCard title="选择退款商品（支持部分退款）">
        {currentOrder.items.map((item) => {
          const value = refundDraft[item.id] || 0;
          return (
            <div className="refund-row" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <span>{money(item.price)}/{item.unit} ｜ 已点：{item.qty}</span>
              </div>
              <Stepper
                value={value}
                minus={() => setRefundDraft((prev) => ({ ...prev, [item.id]: Math.max(0, value - 1) }))}
                plus={() => setRefundDraft((prev) => ({ ...prev, [item.id]: Math.min(item.qty, value + 1) }))}
              />
            </div>
          );
        })}
      </InfoCard>
      <InfoLine label="退款金额" value={money(refundAmount)} strong danger />
      <label className="remark admin-remark">
        <span>退款备注</span>
        <input placeholder="选填，最多50字" />
      </label>
      <button className="success-button wide" disabled={refundAmount <= 0} onClick={confirmRefund}>确认退款</button>
    </div>
  );
}

function ProductsPage() {
  return (
    <div>
      <PageTitle icon={Package} title="商品管理" action={<button className="success-button"><Plus size={15} /> 添加商品</button>} />
      <table>
        <thead><tr><th>商品名称</th><th>价格</th><th>分类</th><th>销量</th><th>操作</th></tr></thead>
        <tbody>
          {menuItems.slice(0, 6).map((item) => (
            <tr key={item.id}><td>{item.name}</td><td>{money(item.price)}</td><td>{item.category}</td><td>{item.sold}</td><td><a>编辑</a> <a>删除</a></td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MembersPage({ members }) {
  return (
    <div>
      <PageTitle icon={UserRound} title="会员管理" action={<button className="success-button"><Plus size={15} /> 添加会员</button>} />
      <div className="member-highlight">
        <div className="avatar">李</div>
        <div>
          <strong>会员卡号：188****1234</strong>
          <span>昵称：老王 ｜ 等级：普通会员 ｜ 累计消费 ¥1,256.00</span>
        </div>
      </div>
      <table>
        <thead><tr><th>手机号</th><th>姓名</th><th>积分</th><th>累计消费</th><th>消费记录</th></tr></thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.phone}>
              <td>{member.phone}</td><td>{member.name}</td><td>{member.points}</td><td>{money(member.spent)}</td><td>{member.records[0]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PointsPage() {
  return (
    <div>
      <PageTitle icon={Star} title="会员积分规则" />
      <InfoCard title="当前积分规则">
        <ul className="plain-list">
          <li>消费 1元 = 1积分</li>
          <li>积分可抵现：100积分 = 1元</li>
          <li>生日当天消费积分2倍</li>
          <li>积分有效期：12个月</li>
        </ul>
      </InfoCard>
      <InfoCard title="积分变动记录">
        <InfoLine label="2025-06-08 消费" value="+132积分" />
        <InfoLine label="2025-06-07 退款" value="-16积分" danger />
        <InfoLine label="2025-06-05 消费" value="+88积分" />
      </InfoCard>
    </div>
  );
}

function MarketingPage() {
  return (
    <div>
      <PageTitle icon={TicketPercent} title="营销 / 优惠管理" action={<button className="success-button"><Plus size={15} /> 新建优惠券</button>} />
      <div className="coupon-tabs"><button className="active">优惠券</button><button>满减活动</button><button>积分兑换</button></div>
      <div className="coupon-list">
        {couponsSeed.map((coupon) => (
          <div className="coupon-card" key={coupon.id}>
            <div>
              <strong>{coupon.title}</strong>
              <span>{coupon.type} ｜ 有效期：{coupon.period}</span>
            </div>
            <StatusBadge>{coupon.enabled ? "启用" : "停用"}</StatusBadge>
          </div>
        ))}
      </div>
    </div>
  );
}

function WeeklyPage({ orders }) {
  const total = orders.reduce((sum, order) => sum + orderTotal(order), 0);
  const sorted = [...menuItems].sort((a, b) => b.sold - a.sold).slice(0, 5);
  return (
    <div>
      <PageTitle icon={Bot} title="AI周报（智能经营分析）" action={<span className="muted">2025-06-02 ~ 2025-06-08</span>} />
      <div className="metrics-grid compact">
        <Metric label="营业额" value={money(total + 4888)} trend="+12.5%" />
        <Metric label="订单数" value="1,125" trend="+8.3%" />
        <Metric label="客单价" value="¥43.45" trend="+5.2%" />
        <Metric label="退款金额" value="¥376" danger />
      </div>
      <div className="detail-grid">
        <InfoCard title="热销商品 TOP5">
          {sorted.map((item, index) => <InfoLine key={item.id} label={`${index + 1}. ${item.name}`} value={`${item.sold}${item.unit}`} />)}
        </InfoCard>
        <InfoCard title="AI经营建议">
          <ul className="plain-list">
            <li>周末营业额最高，建议增加备货。</li>
            <li>啤酒相关优惠带动明显，可考虑延续活动。</li>
            <li>退款主要集中在酒水，建议优化库存提醒。</li>
          </ul>
          <button className="success-button">查看详细分析</button>
        </InfoCard>
      </div>
    </div>
  );
}

function SectionTitle({ color, text }) {
  return <h2 className={`section-title ${color}`}>{text}</h2>;
}

function PageTitle({ icon: Icon, title, action }) {
  return (
    <div className="page-title">
      <h3><Icon size={20} /> {title}</h3>
      {action}
    </div>
  );
}

function Metric({ label, value, trend, danger }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong className={danger ? "danger-text" : ""}>{value}</strong>
      {trend && <em>{trend}</em>}
    </div>
  );
}

function InfoCard({ title, children }) {
  return (
    <div className="info-card">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function ListBlock({ children }) {
  return <div className="list-block">{children}</div>;
}

function InfoLine({ label, value, strong, status, danger }) {
  return (
    <div className="info-line">
      <span>{label}</span>
      <strong className={`${status ? "status-text" : ""} ${danger ? "danger-text" : ""}`}>{strong ? value : value}</strong>
    </div>
  );
}

function Stepper({ value, minus, plus }) {
  return (
    <div className="stepper">
      <button onClick={minus} title="减少"><Minus size={14} /></button>
      <strong>{value}</strong>
      <button onClick={plus} title="增加"><Plus size={14} /></button>
    </div>
  );
}

function StatusBadge({ children, warn }) {
  return <span className={`status-badge ${warn ? "warn" : ""}`}>{children}</span>;
}

createRoot(document.getElementById("root")).render(<App />);
