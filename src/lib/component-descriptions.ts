import type { Locale } from "@/lib/i18n";

export interface LocalizedDescription {
  en: string;
  zh: string;
}

export const COMPONENT_DESCRIPTIONS: Record<string, LocalizedDescription> = {
  // Base UI components (content/docs/components/*)
  accordion: {
    en: "A vertically stacked set of collapsible sections that reveal or hide associated content.",
    zh: "可折叠的手风琴面板组，用于按层级展开或收起关联内容。",
  },
  alert: {
    en: "Displays an inline callout banner for informational, success, warning, or error messages.",
    zh: "用于在页面内醒目展示提示、成功、警告或错误信息的通知横幅。",
  },
  "alert-dialog": {
    en: "A modal dialog that interrupts the user for critical confirmation and requires an explicit action.",
    zh: "用于关键操作二次确认的模态对话框，会阻断当前流程直到用户明确响应。",
  },
  "aspect-ratio": {
    en: "Displays media or arbitrary content within a fixed width-to-height ratio.",
    zh: "按固定宽高比约束图片、视频或任意容器内容的比例布局组件。",
  },
  autocomplete: {
    en: "A text input paired with a filterable suggestion popup for fast option lookup.",
    zh: "带实时联想下拉菜单的输入框，支持快速筛选与补全候选项。",
  },
  avatar: {
    en: "An image element with automatic fallback initials and group stacking support.",
    zh: "用于展示用户头像或品牌图标，内置加载失败占位与头像组叠放能力。",
  },
  badge: {
    en: "A compact label for displaying status indicators, categories, or counts.",
    zh: "紧凑的徽章标签，用于展示状态标记、分类信息或数量计数。",
  },
  breadcrumb: {
    en: "Shows the current page's hierarchical location and allows quick navigation to parent levels.",
    zh: "展示当前页面在层级结构中的路径位置，支持快速返回上级页面。",
  },
  button: {
    en: "Triggers an action or event with polymorphic composition, semantic variants, and loading states.",
    zh: "用于触发操作或事件的基础按钮，支持多态渲染、语义变体与加载态。",
  },
  "button-group": {
    en: "Groups related buttons together with seamless borders and unified spacing.",
    zh: "将一组关联按钮无缝拼接排列，统一边框圆角与视觉层级。",
  },
  calendar: {
    en: "An interactive date calendar supporting single, multiple, and range selection.",
    zh: "交互式日期日历，支持单选、多选以及日期区间选择。",
  },
  card: {
    en: "A structured surface container with header, body, and footer slots for grouping content.",
    zh: "带标题、内容区和底部的结构化卡片容器，用于归类展示相关内容。",
  },
  carousel: {
    en: "A scrollable slideshow container for cycling through images, cards, or media items.",
    zh: "可滑动切换的轮播容器，适用于画廊、卡片组或媒体内容展示。",
  },
  chart: {
    en: "Responsive data visualization wrapper styled with Dive UI semantic tokens.",
    zh: "适配 Dive UI 语义色板与暗黑模式的响应式数据图表封装。",
  },
  checkbox: {
    en: "A binary control allowing users to toggle an option between checked, unchecked, and indeterminate states.",
    zh: "复选框控件，支持选中、未选与半选三种状态切换。",
  },
  "checkbox-group": {
    en: "Manages a related set of checkboxes with shared state, labels, and parent-child selection.",
    zh: "管理一组关联复选框的选中状态，支持共享标签与全选联动。",
  },
  "code-block": {
    en: "Displays syntax-highlighted code snippets with copy support and optional line numbers.",
    zh: "带语法高亮、一键复制与可选行号的代码展示块。",
  },
  collapsible: {
    en: "An interactive panel that smoothly expands and collapses hidden content.",
    zh: "支持平滑高度过渡的可折叠区域，用于按需展开或隐藏辅助内容。",
  },
  "color-picker": {
    en: "An interactive color selector supporting spectrum picking, alpha control, and format conversion.",
    zh: "交互式取色器，支持色盘拾取、透明度调节与多格式色值转换。",
  },
  combobox: {
    en: "Combines a searchable text input with a selectable dropdown list for single or multiple choices.",
    zh: "结合可搜索输入框与下拉选择列表的组合框，支持单选与多选。",
  },
  command: {
    en: "A fast, keyboard-first command palette for searching actions, pages, and shortcuts.",
    zh: "键盘优先的命令面板，用于快速检索全局操作、页面跳转与快捷键。",
  },
  composer: {
    en: "A structured rich-text message composer with toolbar slots and keyboard submission.",
    zh: "结构化的富文本消息输入容器，支持工具栏扩展与快捷键发送。",
  },
  "context-menu": {
    en: "Displays a contextual menu of actions at the pointer position on right-click.",
    zh: "右键触发的上下文操作菜单，在指针位置就近弹出关联指令。",
  },
  "date-selector": {
    en: "A compact date picker combining quick presets with a popover calendar.",
    zh: "结合快捷预设与弹出式日历的轻量日期选择器。",
  },
  dialog: {
    en: "A modal window layered over the main content for focused forms, details, or confirmations.",
    zh: "浮于主界面之上的模态对话框，用于承载专注表单、详情查看或操作确认。",
  },
  direction: {
    en: "Provides LTR or RTL reading direction context to nested Base UI primitives.",
    zh: "为子树内的 Base UI 组件提供从左到右（LTR）或从右到左（RTL）的排版方向上下文。",
  },
  drawer: {
    en: "A slide-over panel anchored to an edge of the viewport with gesture-friendly dismissal.",
    zh: "贴合屏幕边缘滑出的抽屉面板，支持手势拖拽关闭与移动端适配。",
  },
  "dropdown-menu": {
    en: "Displays a menu of actions or options triggered by a button click.",
    zh: "点击按钮展开的下拉操作菜单，支持分组、快捷键提示与多级子菜单。",
  },
  "emoji-picker": {
    en: "A searchable emoji selector organized by category with skin-tone support.",
    zh: "按分类组织且支持关键词搜索的 Emoji 表情选择器。",
  },
  empty: {
    en: "A clean placeholder state for empty lists, search results, or unconfigured views.",
    zh: "用于空列表、无搜索结果或未配置状态的空态占位提示组件。",
  },
  field: {
    en: "Associates a form control with its label, helper description, and validation error message.",
    zh: "将表单控件与标签、辅助说明及校验错误信息自动关联的字段容器。",
  },
  fieldset: {
    en: "Groups related form fields under a shared legend for clearer structure and accessibility.",
    zh: "将一组相关表单字段归类在统一标题下，提升表单结构清晰度与无障碍体验。",
  },
  "file-type": {
    en: "Renders crisp monochrome file-extension icons for common document, code, and media types.",
    zh: "根据文件扩展名渲染清晰的文档、代码与媒体类型图标。",
  },
  form: {
    en: "Coordinates native constraint validation, error reporting, and submission across form fields.",
    zh: "协调表单内多个字段的原生校验、错误反馈与提交流程。",
  },
  frame: {
    en: "A subtle recessed container that frames nested panels, lists, or tables with double-bezel depth.",
    zh: "带双层内嵌质感的框架容器，用于包裹列表、设置项或数据面板。",
  },
  group: {
    en: "Visually joins adjacent inputs, buttons, or controls into a single cohesive bar.",
    zh: "将相邻的输入框、按钮或控件拼接为一个紧凑连贯的组合条。",
  },
  "hover-card": {
    en: "Reveals supplementary preview content when hovering or focusing on a trigger element.",
    zh: "鼠标悬停或键盘聚焦触发元素时弹出的轻量预览浮卡。",
  },
  "icon-stack": {
    en: "Displays an overlapping row of icons to represent collections, integrations, or toolsets.",
    zh: "以重叠堆叠形式展示一组图标，常用于表示集成列表或工具集合。",
  },
  "icon-tile": {
    en: "A framed square container for presenting icons with consistent sizing and surface depth.",
    zh: "带统一尺寸与精致底面的方形图标底座，用于突出展示功能图标。",
  },
  input: {
    en: "A single-line text input field with sizing, validation ring states, and unstyled composition mode.",
    zh: "单行文本输入框，支持多档尺寸、校验焦点环以及无边框嵌入模式。",
  },
  "input-group": {
    en: "Attaches leading or trailing addons, icons, and action buttons cleanly around an input.",
    zh: "在输入框前后无缝拼接前缀文本、图标或快捷操作按钮的组合容器。",
  },
  "input-otp": {
    en: "A segmented verification-code input supporting paste, keyboard navigation, and auto-advance.",
    zh: "分段式验证码输入框，支持整段粘贴、键盘方向移动与自动跳格。",
  },
  item: {
    en: "A flexible list-row primitive with leading media, title, description, and trailing action slots.",
    zh: "通用的列表行容器，提供左侧图标/头像、主副标题与右侧操作位。",
  },
  kanban: {
    en: "A multi-column drag-and-drop board for organizing tasks across workflow stages.",
    zh: "支持多列拖拽排序的看板组件，用于按状态流转管理任务卡片。",
  },
  kbd: {
    en: "Renders keyboard keys and shortcut combinations in a crisp, tactile keycap style.",
    zh: "以精致键帽样式展示键盘按键与快捷键组合。",
  },
  label: {
    en: "An accessible text label that associates with and focuses its paired form control.",
    zh: "与表单控件关联的无障碍标签，点击可自动聚焦对应输入项。",
  },
  menu: {
    en: "A versatile floating menu supporting items, checkboxes, radio groups, and nested submenus.",
    zh: "功能完整的浮动菜单，支持普通项、复选、单选分组与多级嵌套子菜单。",
  },
  menubar: {
    en: "A horizontal desktop-style menu bar with keyboard navigation across top-level menus.",
    zh: "桌面应用风格的横向顶部菜单栏，支持键盘在多个顶层菜单间快速切换。",
  },
  meter: {
    en: "Displays a scalar measurement within a known range, such as quota or storage usage.",
    zh: "用于在已知区间内展示标量度量值（如配额、磁盘或上下文占用比例）。",
  },
  "native-select": {
    en: "A styled native HTML select element for lightweight, mobile-friendly option picking.",
    zh: "经统一视觉修饰的原生下拉选择框，轻量且天然适配移动端滚轮。",
  },
  "navigation-menu": {
    en: "A top-level site navigation bar with animated mega-menu dropdown panels.",
    zh: "带平滑展开下拉面板的站点顶层导航菜单栏。",
  },
  "number-field": {
    en: "A numeric input with increment/decrement stepper buttons, scrub support, and range clamping.",
    zh: "带加减微调按钮与范围限制的数值输入框，支持键盘步进调节。",
  },
  "otp-field": {
    en: "A Base UI-powered one-time passcode input with accessible slot focus and paste handling.",
    zh: "一次性验证码输入组件，支持槽位高亮聚焦与剪贴板一键粘贴。",
  },
  pagination: {
    en: "Navigation controls for moving between pages of a large dataset or list.",
    zh: "用于长列表或大数据表格翻页跳转的分页导航控件。",
  },
  "phone-input": {
    en: "An international phone number input with country code selector and automatic formatting.",
    zh: "支持国家区号选择与号码自动格式化的国际手机号输入框。",
  },
  popover: {
    en: "Displays rich interactive content in a floating panel anchored to a trigger element.",
    zh: "锚定在触发元素附近的浮动弹出面板，用于承载轻量表单或操作内容。",
  },
  "preview-card": {
    en: "A hover-triggered preview popover with directional placement, sizing presets, and optional arrow.",
    zh: "悬停触发的内容预览卡片，支持四方向定位、多档尺寸与可选指向箭头。",
  },
  progress: {
    en: "Visualizes the completion progress of a determinate or indeterminate task.",
    zh: "用于直观展示确定或不确定任务执行进度的进度条组件。",
  },
  "radio-group": {
    en: "A set of mutually exclusive options where only one item can be selected at a time.",
    zh: "互斥单选框组，同一时间仅允许选中其中一个选项。",
  },
  rating: {
    en: "An interactive star-rating input supporting half-steps, hover preview, and read-only display.",
    zh: "交互式星级评分控件，支持悬停预览与只读分数展示。",
  },
  resizable: {
    en: "A split-pane layout with draggable handles for resizing adjacent panels.",
    zh: "带可拖拽分隔手柄的可调分栏布局容器。",
  },
  "scroll-area": {
    en: "A custom scrollable viewport with unobtrusive floating scrollbars and optional edge fades.",
    zh: "带极简悬浮滚动条与可选边缘渐隐效果的自定义滚动容器。",
  },
  scrollspy: {
    en: "Automatically highlights the active navigation link corresponding to the current scroll section.",
    zh: "根据页面滚动位置自动高亮对应章节目录项的滚动监听组件。",
  },
  "segmented-control": {
    en: "A pill-style multi-option selector with a smoothly sliding active indicator.",
    zh: "带平滑滑动选中指示器的分段控制器，适合在少量互斥视图间快速切换。",
  },
  select: {
    en: "A custom dropdown selector with keyboard navigation, grouping, and collision-aware positioning.",
    zh: "支持键盘导航、选项分组与智能防遮挡定位的自定义下拉选择器。",
  },
  separator: {
    en: "A subtle horizontal or vertical hairline that visually divides sections or toolbar items.",
    zh: "用于在视觉上分隔内容区块或工具栏项的水平/垂直细分割线。",
  },
  sheet: {
    en: "A side-anchored modal panel that slides in from any edge for secondary workflows or settings.",
    zh: "从屏幕四边滑出的侧边抽屉面板，适用于详情编辑、筛选器或设置页。",
  },
  sidebar: {
    en: "A collapsible application navigation sidebar with desktop rail mode and mobile drawer support.",
    zh: "支持折叠图标栏与移动端抽屉自适应的应用级侧边导航框架。",
  },
  "signature-pad": {
    en: "A smooth pointer-drawn canvas for capturing handwritten signatures with clear and export controls.",
    zh: "基于画布的平滑手写签名板，支持清除重写与图像导出。",
  },
  skeleton: {
    en: "An animated placeholder block that previews page layout while content is loading.",
    zh: "在数据加载过程中模拟页面结构轮廓的骨架屏占位组件。",
  },
  slider: {
    en: "A draggable range input for selecting a single numeric value or a min-max interval.",
    zh: "可拖拽调节单个数值或最小-最大区间的滑块输入控件。",
  },
  sonner: {
    en: "An opinionated toast notification stack supporting promises, actions, and swipe dismissal.",
    zh: "支持异步 Promise 状态、操作按钮与滑动关闭的堆叠式轻提示通知。",
  },
  sortable: {
    en: "Drag-and-drop list and grid reordering with smooth layout animations.",
    zh: "支持流畅位移动画的拖拽排序列表与网格组件。",
  },
  spinner: {
    en: "A lightweight animated loading indicator for buttons, inline actions, and async states.",
    zh: "轻量级加载旋转指示器，适用于按钮、局部刷新与异步等待状态。",
  },
  stepper: {
    en: "Guides users through a multi-step workflow with clear progress indicators.",
    zh: "清晰展示多步骤流程当前进度与完成状态的步骤条组件。",
  },
  switch: {
    en: "A tactile boolean toggle control for immediately turning a setting on or off.",
    zh: "用于即时开启或关闭某项设置的布尔开关控件。",
  },
  table: {
    en: "A clean semantic HTML table with restrained borders, hover states, and numeric alignment.",
    zh: "结构清晰的语义化数据表格，内置克制边框、悬停高亮与数值对齐样式。",
  },
  tabs: {
    en: "Organizes content into switchable panels with an animated sliding or underline indicator.",
    zh: "带平滑滑动或下划线指示器的标签页组件，用于在同一区域切换多组内容。",
  },
  textarea: {
    en: "A multi-line text input supporting automatic content-height growth and validation states.",
    zh: "多行文本输入框，支持随内容自动撑高、多档尺寸与校验状态反馈。",
  },
  "time-picker": {
    en: "A structured time input for selecting hours, minutes, and periods cleanly.",
    zh: "结构化的时间选择器，支持时、分与时段精准输入。",
  },
  timeline: {
    en: "Displays chronological events, milestones, or activity logs along a vertical axis.",
    zh: "按时间顺序展示事件节点、里程碑或操作日志的垂直时间轴组件。",
  },
  toast: {
    en: "A brief, non-intrusive notification popup managed via Base UI Toast queue.",
    zh: "基于 Base UI Toast 队列管理的轻量非阻塞消息提示弹窗。",
  },
  toggle: {
    en: "A two-state button that can be toggled on or off.",
    zh: "可在开启与关闭两种状态间切换的双态按钮。",
  },
  "toggle-group": {
    en: "A group of two-state toggle buttons supporting single or multiple active selections.",
    zh: "由多个双态按钮组成的切换组，支持单选或多选高亮模式。",
  },
  toolbar: {
    en: "A keyboard-navigable horizontal container for grouping formatting or editor actions.",
    zh: "支持方向键焦点漫游的工具栏容器，用于收纳编辑或快捷操作按钮。",
  },
  tooltip: {
    en: "A brief floating label that appears on hover or focus to clarify an icon or control.",
    zh: "鼠标悬停或键盘聚焦时浮现的简短提示气泡，用于解释图标或控件含义。",
  },
  tree: {
    en: "A hierarchical expandable tree view for browsing nested folders, files, or categories.",
    zh: "可逐级展开的树形视图，适用于文件目录、组织架构或嵌套分类浏览。",
  },

  // Highlighted AI & Block components
  "ai-prompt": {
    en: "A composable AI prompt composer with provider brand marks, nested thinking-effort menus, slash commands, attachments, variants, and slots.",
    zh: "可组合的 AI 提示词输入框，内置多厂商模型图标、嵌套思考强度菜单、斜杠命令、附件上传以及多变体与插槽。",
  },
  "mcp-server-panel": {
    en: "An expandable MCP server connection panel with companion Form/JSON config dialog and row overflow actions.",
    zh: "可展开的 MCP 服务连接面板，内置表单/JSON 双模式配置弹窗与单行操作菜单。",
  },
  "reviewable-diff": {
    en: "An interactive per-hunk code diff review card with Keep, Discard, Undo, Keep All, and collapsible hunks.",
    zh: "支持逐块接受、拒绝、撤销与一键折叠的交互式代码变更审批卡片。",
  },
  "action-search-bar": {
    en: "An interactive command-style search bar with instant filtering and keyboard action triggers.",
    zh: "支持实时筛选与键盘快捷键触发的交互式指令搜索栏。",
  },
  announcement: {
    en: "A compact pill banner for highlighting product releases, changelogs, or status updates.",
    zh: "紧凑的胶囊式公告条，用于突出展示版本发布、更新日志或重要通知。",
  },
  "avatar-stack": {
    en: "An overlapping horizontal stack of user avatars with optional hover reveal and overflow count.",
    zh: "水平叠放的头像组组件，用于展示协作者或团队成员列表。",
  },
  banner: {
    en: "A dismissible top-level notification banner for system alerts, promotions, or status notices.",
    zh: "可关闭的顶栏通告横幅，适用于系统提示、维护通知或活动引导。",
  },
  "bento-grid": {
    en: "A responsive multi-card Bento grid layout for showcasing product features and live previews.",
    zh: "响应式多卡片 Bento 网格布局，用于高密度展示核心特性与交互模块。",
  },
  "card-flip": {
    en: "A physics-driven 3D flippable card supporting pointer drag, flick velocity, and keyboard flip.",
    zh: "带物理惯性与拖拽翻转手势的 3D 双面卡片组件。",
  },
  "card-stack": {
    en: "An interactive stacked deck of cards that smoothly cycles front-to-back on click or drag.",
    zh: "支持点击与拖拽循环切换的立体层叠卡片组。",
  },
  cascader: {
    en: "A multi-level cascading selector for picking values from hierarchical category trees.",
    zh: "用于从多级嵌套分类树中逐层选择选项的级联选择器。",
  },
  choicebox: {
    en: "Selectable option cards with titles, descriptions, and radio or checkbox semantics.",
    zh: "带标题与说明的可选卡片组，支持单选与多选配置场景。",
  },
  comparison: {
    en: "A draggable split-screen slider for comparing before-and-after images or layouts.",
    zh: "可拖拽分割线的左右对比组件，用于呈现前后视觉或版本差异。",
  },
  "contribution-graph": {
    en: "A GitHub-style calendar heatmap visualizing daily activity intensity over time.",
    zh: "GitHub 风格的日历贡献热力图，用于可视化每日活跃度分布。",
  },
  "credit-card": {
    en: "A realistic interactive payment card preview with flip-to-CVV and number formatting.",
    zh: "交互式银行卡预览组件，支持卡号格式化与翻转查看安全码。",
  },
  "currency-transfer": {
    en: "A multi-step currency transfer card with live rate conversion and confirmation feedback.",
    zh: "带实时汇率换算与确认反馈的跨境/多币种转账卡片。",
  },
  cursor: {
    en: "A multiplayer-style labeled cursor indicator for collaborative canvases and presence demos.",
    zh: "多人协作风格的带名牌指针指示器，适用于画布协作成员展示。",
  },
  "data-grid": {
    en: "A high-density interactive data grid with sorting, filtering, selection, and pagination.",
    zh: "支持排序、筛选、行选择与分页的高密度交互式数据表格。",
  },
  deck: {
    en: "A swipeable card deck with spring physics for triage, onboarding, or media browsing.",
    zh: "带弹簧物理手势的可滑动卡片叠，适用于快速筛选、引导或内容浏览。",
  },
  "dialog-stack": {
    en: "A nested stack of modal dialogs with depth scaling and step-by-step navigation.",
    zh: "支持层级缩放与多步推进的堆叠式模态对话框组。",
  },
  "dive-calendar": {
    en: "A full-featured event calendar view supporting month navigation and schedule badges.",
    zh: "支持月份切换与日程标记的完整日历视图组件。",
  },
  "dive-code-block": {
    en: "A multi-file syntax-highlighted code block with tab switching and one-click copy.",
    zh: "支持多文件标签切换、语法高亮与一键复制的代码块组件。",
  },
  "dive-code-viewer": {
    en: "An interactive file-tree code viewer for browsing multi-file source repositories.",
    zh: "带文件目录树的交互式多文件源码浏览器。",
  },
  "dive-color-picker": {
    en: "A tactile color picker with hue/alpha sliders, eyedropper support, and format switching.",
    zh: "支持色相/透明度滑块、吸管取色与多格式切换的取色面板。",
  },
  "dive-combobox": {
    en: "A searchable combobox block with async-friendly filtering and grouped items.",
    zh: "支持分组展示与快速检索的高阶组合选择框。",
  },
  "dive-file-upload": {
    en: "A drag-and-drop file uploader with progress states, previews, and validation.",
    zh: "支持拖拽上传、进度反馈、缩略图预览与格式校验的文件上传块。",
  },
  "dive-gantt": {
    en: "An interactive project timeline Gantt chart with draggable task bars and milestones.",
    zh: "支持拖拽排期与里程碑标记的交互式甘特图组件。",
  },
  "dive-kanban": {
    en: "A multi-column Kanban workflow board with drag-and-drop card transitions.",
    zh: "支持跨列拖拽流转的多列看板工作流组件。",
  },
  "dive-rating": {
    en: "An accessible star rating block with hover feedback and custom precision.",
    zh: "支持悬停预览与自定义精度的无障碍星级评分组件。",
  },
  "dive-signature-pad": {
    en: "An interactive signature capture canvas with undo, clear, and PNG export.",
    zh: "支持撤销、清空与图片导出的交互式手写签名板。",
  },
  "dive-spinner": {
    en: "A collection of refined monochrome loading spinners for async UI states.",
    zh: "一组克制精致的单色加载动画指示器集合。",
  },
  "dive-table": {
    en: "A composable data table built on TanStack Table with sorting and column visibility.",
    zh: "基于 TanStack Table 构建的可组合数据表，支持排序与列显隐控制。",
  },
  "dive-tree": {
    en: "An expandable file and folder tree view with selection and custom node icons.",
    zh: "支持节点展开、选中与自定义图标的层级文件树组件。",
  },
  dropzone: {
    en: "A clean drag-and-drop upload zone with file type filtering and size limits.",
    zh: "支持文件类型过滤与大小限制的简洁拖拽上传区。",
  },
  editor: {
    en: "A rich text editor block with formatting toolbar and keyboard shortcuts.",
    zh: "带格式化工具栏与快捷键支持的富文本编辑器区块。",
  },
  "event-calendar": {
    en: "A multi-view calendar (month, week, day, agenda) for managing scheduled events.",
    zh: "支持月/周/日/日程多视图切换的事件日历管理组件。",
  },
  filters: {
    en: "A composable filter bar supporting operators, multi-select facets, and active chips.",
    zh: "支持多条件操作符与已选标签芯片的可组合高级筛选栏。",
  },
  gantt: {
    en: "A structured Gantt schedule grid for planning tasks across dates and phases.",
    zh: "用于按日期与阶段规划任务排期的结构化甘特图组件。",
  },
  glimpse: {
    en: "A hover link-preview card displaying rich metadata, title, and thumbnail for URLs.",
    zh: "悬停链接时展示标题、简介与封面的富媒体链接预览卡。",
  },
  "hold-button": {
    en: "A press-and-hold confirmation button that fills progressively to prevent accidental clicks.",
    zh: "长按蓄力确认按钮，通过进度填充动画防止高危操作误触。",
  },
  "image-crop": {
    en: "An interactive image cropper supporting aspect-ratio locking and live preview.",
    zh: "支持固定比例裁剪与实时预览的交互式图片裁剪组件。",
  },
  "image-zoom": {
    en: "Click-to-zoom lightbox preview for inspecting high-resolution images in place.",
    zh: "点击平滑放大查看高清大图的轻量图片缩放灯箱组件。",
  },
  list: {
    en: "A drag-and-drop reorderable list block with grouped sections and status indicators.",
    zh: "支持分组与拖拽重排的交互式列表区块。",
  },
  marquee: {
    en: "A smooth infinite-scrolling marquee strip with pause-on-hover and edge fade.",
    zh: "支持悬停暂停与边缘渐隐的无缝循环跑马灯条。",
  },
  "metric-card": {
    en: "An interactive KPI metric card with hoverable sparkline trend and delta badge.",
    zh: "带交互式趋势折线与环比变化标记的核心指标趋势卡片。",
  },
  "mini-calendar": {
    en: "A compact horizontal strip calendar for quick day-by-day date selection.",
    zh: "紧凑的横向日期条组件，适合轻量级按日快速切换。",
  },
  "morph-popover": {
    en: "A shared-layout morphing popover that transitions smoothly from trigger to panel.",
    zh: "触发按钮与内容面板之间平滑形变过渡的共享布局浮层。",
  },
  "notification-stack": {
    en: "An expandable stack of grouped notifications with smooth spring fan-out.",
    zh: "支持平滑展开与折叠的分组通知堆叠卡片。",
  },
  "particle-button": {
    en: "An interactive action button with subtle particle burst feedback on click.",
    zh: "点击时呈现细腻粒子扩散反馈的交互式动效按钮。",
  },
  pill: {
    en: "A compact status pill combining avatars, icons, indicators, and deltas.",
    zh: "可组合头像、状态点、图标与变化值的紧凑胶囊徽标。",
  },
  "bottom-nav": {
    en: "A responsive bottom navigation bar with floating double-bezel dock, full-width safe-area docked, and minimal variants.",
    zh: "响应式底部导航栏组件，支持悬浮双倒角胶囊 Dock、全宽安全区吸底与极简三种变体。",
  },
  navbar: {
    en: "A responsive site header with sticky, floating pill, and bordered variants plus a built-in Base UI mobile Sheet drawer.",
    zh: "响应式站点顶栏组件，支持吸顶磨砂、悬浮双倒角胶囊与边框变体，内置移动端 Base UI 侧滑导航抽屉。",
  },
  "profile-dropdown": {
    en: "An account profile trigger and menu displaying user status, workspace, and quick actions.",
    zh: "展示用户状态、工作区信息与快捷入口的个人资料下拉菜单。",
  },
  "promise-toast": {
    en: "An async action trigger demonstrating pending, success, and error toast transitions.",
    zh: "展示异步请求加载中、成功与失败状态平滑衔接的提示触发器。",
  },
  "qr-code": {
    en: "A crisp SVG QR code generator supporting custom size, logo overlay, and error correction.",
    zh: "清晰矢量二维码生成器，支持尺寸自定义、中心徽标与容错率配置。",
  },
  reel: {
    en: "A vertical story/video reel viewer with progress bars and tap navigation.",
    zh: "带进度条与点击切换的竖屏短视频/动态流浏览组件。",
  },
  "relative-time": {
    en: "Displays live human-readable relative timestamps with full date hover details.",
    zh: "展示实时相对时间（如 3 分钟前）并支持悬停查看完整时间戳。",
  },
  sandbox: {
    en: "An interactive split-pane code playground with live preview and console output.",
    zh: "带实时渲染预览与控制台输出的分栏代码沙盒组件。",
  },
  "save-button": {
    en: "A tactile bookmark button with spring ribbon fill and collection picker popover.",
    zh: "带书签丝带填充动效与收藏夹选择浮层的精致收藏按钮。",
  },
  "seat-map": {
    en: "An interactive venue seat picker supporting sections, availability states, and multi-select.",
    zh: "支持分区、空座状态与多选交互的场馆/影院选座图组件。",
  },
  "slide-to-confirm": {
    en: "A draggable slider confirmation control for deliberate, irreversible actions.",
    zh: "通过向右滑动解锁确认的防误触滑块确认组件。",
  },
  "smooth-drawer": {
    en: "A fluid motion-driven drawer sheet with spring open/close transitions.",
    zh: "带丝滑弹簧展开与收起动效的流畅抽屉面板。",
  },
  "smooth-tab": {
    en: "Swipeable physics-driven tabs with rubber-band edge resistance and sliding indicator.",
    zh: "支持左右滑动手势、边缘橡皮筋回弹与平滑指示器的交互标签页。",
  },
  snippet: {
    en: "A compact copyable CLI command snippet with package-manager tab switching.",
    zh: "支持多包管理器切换与一键复制的紧凑命令行代码片段条。",
  },
  status: {
    en: "A live status indicator pill with pulsing online, degraded, and offline states.",
    zh: "带呼吸灯动效的在线、降级与离线实时状态指示胶囊。",
  },
  "status-island": {
    en: "A Dynamic Island-inspired morphing status pill for live background tasks and alerts.",
    zh: "灵动岛风格的形变状态胶囊，用于展示后台任务进度与实时通知。",
  },
  stories: {
    en: "A horizontal stories carousel with ring indicators and interactive viewer.",
    zh: "带未读光环与交互式查看器的横向动态故事流组件。",
  },
  tags: {
    en: "A searchable multi-tag input supporting creation, removal, and keyboard navigation.",
    zh: "支持搜索、新建、删除与键盘导航的多标签输入选择器。",
  },
  "theme-customizer": {
    en: "One-click OKLCH theme color and border-radius customizer with the signature Dive 35mm underwater silver-stone palette.",
    zh: "一键切换 OKLCH 主题色与圆角的主题定制器，内置 Dive 35mm 水下石雕银灰默认主题并支持复制 CSS 变量。",
  },
  "theme-switcher": {
    en: "A compact segmented toggle for switching between light, dark, and system themes.",
    zh: "用于在亮色、暗色与跟随系统主题间一键切换的紧凑分段开关。",
  },
  ticker: {
    en: "A live market/metric ticker badge showing symbol, price, and percentage delta.",
    zh: "展示代码、实时价格与涨跌幅的紧凑行情/指标标签。",
  },
  "type-writer": {
    en: "An animated typewriter text effect cycling smoothly through phrases with a blinking cursor.",
    zh: "带光标闪烁与平滑循环打字动画的打字机文字动效组件。",
  },
  "uptime-card": {
    en: "A service health bar visualizing historical uptime intervals and incident tooltips.",
    zh: "展示历史可用率分段柱状图与故障悬停详情的服务健康度卡片。",
  },
  "video-player": {
    en: "A minimal custom video player with play/pause, timeline scrubbing, and volume controls.",
    zh: "内置播放控制、进度拖拽与音量调节的极简自定义视频播放器。",
  },
};

export function getLocalizedDocDescription(
  slug: string[] | undefined,
  locale: Locale,
  fallback?: string,
): string | undefined {
  const leaf = slug?.at(-1);
  if (leaf && COMPONENT_DESCRIPTIONS[leaf]) {
    return COMPONENT_DESCRIPTIONS[leaf][locale];
  }
  return fallback;
}

const SIDEBAR_LABELS_ZH: Record<string, string> = {
  // Root tabs
  Guides: "指南",
  Components: "基础组件",
  Blocks: "复合区块",
  AI: "AI 组件",
  Web3: "Web3 组件",
  // Guides
  "Getting Started": "快速开始",
  // Components
  "Actions & Triggers": "操作与触发",
  "Text & Numeric Inputs": "文本与数字输入",
  "Pickers & Selection": "选择器与拾取",
  "Form Structure": "表单结构",
  "Overlays & Dialogs": "弹窗与浮层",
  "Menus & Command": "菜单与命令",
  Navigation: "导航",
  "Data Display": "数据展示",
  "Feedback & Status": "反馈与状态",
  "Layout & Containers": "布局与容器",
  // Blocks
  "Tables, Trees & Filters": "表格、树与筛选",
  "Calendars & Planning": "日历与排期",
  "Code & Sandbox": "代码与沙盒",
  "Media & Upload": "媒体与上传",
  "Metrics & Domain Cards": "指标与业务卡片",
  "Motion Surfaces & Overlays": "动效卡片与浮层",
  "Status & Notifications": "状态与通知",
  "Interactive Controls & Text": "微交互控件与文字",
  // AI
  "Conversations & Threads": "会话与线程",
  "Messages & Streaming": "消息与流式输出",
  "Prompt & Input": "提示词与输入",
  "Reasoning & Planning": "思考与规划",
  "Tools & Traces": "工具调用与追踪",
  "Search & Citations": "检索与引用",
  "Approval & Governance": "审批与治理",
  "Multi-Agent & Jobs": "多智能体与任务",
  "Code & Artifacts": "代码与画布产物",
  Multimodal: "多模态交互",
  "Reports & Structured UI": "报告与结构化视图",
  // Web3
  "Wallet & Identity": "钱包与身份",
  "Tokens & Market": "代币与行情",
  "Inputs & Swap": "输入与兑换",
};

const TAB_DESCRIPTIONS_ZH: Record<string, string> = {
  "Setup, CLI registry, and MCP": "安装配置、CLI 注册表与 MCP 接入",
  "Accessible UI components": "基于 Base UI 的无障碍基础原语",
  "Composite product blocks": "面向业务场景的复合交互区块",
  "Chat, reasoning, and agent UI": "对话、推理与智能体界面组件",
  "Wallet, identity, tokens, and swap UI": "钱包连接、链上身份、代币与兑换界面",
};

export function localizePageTree<
  T extends {
    children?: unknown[];
    type?: string;
    name?: unknown;
    url?: string;
    description?: unknown;
  },
>(node: T, locale: Locale): T {
  const localizedChildren = Array.isArray(node.children)
    ? node.children.map((child) =>
        child && typeof child === "object"
          ? localizePageTree(child as T, locale)
          : child,
      )
    : undefined;

  let nextName = node.name;
  let nextDescription = node.description;

  if (
    locale === "zh" &&
    (node.type === "folder" || node.type === "separator") &&
    typeof node.name === "string"
  ) {
    nextName = SIDEBAR_LABELS_ZH[node.name] ?? node.name;
  }

  if (
    locale === "zh" &&
    node.type === "folder" &&
    typeof node.description === "string"
  ) {
    nextDescription = TAB_DESCRIPTIONS_ZH[node.description] ?? node.description;
  }

  if (node.type === "page" && typeof node.url === "string") {
    const leaf = node.url.split("/").filter(Boolean).at(-1);
    const localized = leaf ? COMPONENT_DESCRIPTIONS[leaf]?.[locale] : undefined;
    if (localized) {
      nextDescription = localized;
    }
  }

  if (
    nextName !== node.name ||
    nextDescription !== node.description ||
    localizedChildren
  ) {
    return {
      ...node,
      name: nextName,
      description: nextDescription,
      ...(localizedChildren ? { children: localizedChildren } : {}),
    };
  }

  return node;
}
