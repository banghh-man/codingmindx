import type { CSSProperties, ReactNode } from "react";
import Brand from "./brand";

type PageKind =
  | "home"
  | "admin"
  | "mentor"
  | "learning"
  | "courses"
  | "roadmap"
  | "auth"
  | "register"
  | "workshop";

export function Skeleton({
  width = "100%",
  height = 14,
  circle = false,
  className = "",
}: {
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  circle?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={
        "sk-placeholder" +
        (circle ? " sk-circle" : "") +
        (className ? " " + className : "")
      }
      style={{ width, height }}
    />
  );
}

function LoadingRegion({
  children,
  className = "",
  label = "Đang tải nội dung",
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <div className={"sk-region " + className} aria-busy="true" role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="sk-layout">
        {children}
      </div>
    </div>
  );
}

function Lines({ count = 3 }: { count?: number }) {
  return (
    <div className="sk-lines">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton
          key={index}
          width={index === count - 1 ? "64%" : index === 0 ? "88%" : "100%"}
        />
      ))}
    </div>
  );
}

function Header({
  learning = false,
  home = false,
}: {
  learning?: boolean;
  home?: boolean;
}) {
  return (
    <header className="sk-header">
      <Brand variant={learning ? "microLAB" : "coding-space"} />
      {home && (
        <div className="sk-header-links">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} width={72} height={13} />
          ))}
        </div>
      )}
      <div className="sk-header-actions">
        <Skeleton circle width={34} height={34} />
        <Skeleton width={124} height={34} />
      </div>
    </header>
  );
}

function CardGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="sk-card-grid">
      {Array.from({ length: count }, (_, index) => (
        <article className="sk-card sk-content-card" key={index}>
          <Skeleton height={132} className="sk-card-art" />
          <Skeleton width="72%" height={19} />
          <Lines count={2} />
          <Skeleton width="46%" height={34} />
        </article>
      ))}
    </div>
  );
}

function Table({ rows = 5 }: { rows?: number }) {
  return (
    <div className="sk-card sk-table">
      <div className="sk-table-head">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} width="65%" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, index) => (
        <div className="sk-table-row" key={index}>
          <div className="sk-identity">
            <Skeleton width={44} height={44} />
            <div>
              <Skeleton width="90%" height={17} />
              <Skeleton width="65%" />
            </div>
          </div>
          <Lines count={2} />
          <Skeleton width="72%" height={21} />
          <Skeleton width={72} height={30} />
        </div>
      ))}
    </div>
  );
}

function AdminContent() {
  return (
    <div className="sk-admin">
      <aside className="sk-admin-sidebar">
        <div className="sk-admin-brand">
          <Brand variant="coding-space" inverse />
        </div>
        <div className="sk-admin-nav">
          <span>HỆ THỐNG</span>
          <div className="sk-admin-active">
            <Skeleton width={24} height={24} />
            Tổng quan
          </div>
          <div>
            <Skeleton width={24} height={24} />
            Tài khoản & phân quyền
          </div>
          <span>NỘI DUNG</span>
          <div>
            <Skeleton width={24} height={24} />
            Quản lý bài tập
          </div>
          <div>
            <Skeleton width={24} height={24} />
            Quản lý carousel
          </div>
          <div>
            <Skeleton width={24} height={24} />
            Quản lý lộ trình
          </div>
        </div>
        <div className="sk-sidebar-footer">
          <Skeleton circle width={38} height={38} />
          <Lines count={2} />
        </div>
      </aside>
      <div className="sk-admin-main">
        <header className="sk-header sk-admin-header">
          <Skeleton width={168} height={20} />
          <div className="sk-header-actions">
            <Skeleton width={110} height={34} />
            <Skeleton circle width={38} height={38} />
          </div>
        </header>
        <div className="sk-admin-body">
          <div className="sk-page-heading">
            <h1>Tổng quan hệ thống</h1>
            <Skeleton width="min(390px, 85%)" height={16} />
          </div>
          <AnalyticsLoading />
        </div>
      </div>
    </div>
  );
}

function CourseNav({ mentor }: { mentor: boolean }) {
  return (
    <>
      <Header learning={!mentor} />
      {mentor && (
        <div className="sk-mentor-tabs">
          <span>Bài học 00–05</span>
          <span>Nội dung gửi Zalo</span>
        </div>
      )}
      <div className="sk-course-nav">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index}>
            <Skeleton width={26} height={26} />
            <div>
              <Skeleton width="56%" height={12} />
              <Skeleton width="90%" height={13} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function EditorContent() {
  return (
    <div className="sk-card sk-editor">
      <div className="sk-workshop-toolbar">
        <Skeleton width="35%" height={34} />
        <Skeleton width={88} height={34} />
        <Skeleton width={64} height={34} />
      </div>
      <div className="sk-editor-body">
        <div className="sk-editor-sidebar">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} height={23} />
          ))}
        </div>
        <div className="sk-editor-blocks">
          <Skeleton width="54%" height={42} />
          <Skeleton width="47%" height={42} />
          <Skeleton width="42%" height={42} />
        </div>
      </div>
    </div>
  );
}

function BoardContent() {
  return (
    <div className="sk-card sk-board">
      <Skeleton width="58%" height={20} />
      <Skeleton height={36} />
      <Skeleton className="sk-board-area" height={280} />
      <Skeleton height={36} />
      <Skeleton height={36} />
    </div>
  );
}

export function EditorLoading() {
  return (
    <LoadingRegion
      label="Đang tải trình lập trình"
      className="sk-editor-module"
    >
      <EditorContent />
    </LoadingRegion>
  );
}

export function BenchLoading() {
  return (
    <LoadingRegion label="Đang tải bàn mạch 3D" className="sk-bench-module">
      <Skeleton height={360} />
    </LoadingRegion>
  );
}

export function WorkshopLoading() {
  return (
    <LoadingRegion
      label="Đang tải bàn thực hành"
      className="sk-workshop-region"
    >
      <div className="sk-card sk-workshop-heading">
        <Skeleton width={88} height={18} />
        <Skeleton width="48%" height={15} />
        <Skeleton width={100} height={36} />
      </div>
      <div className="sk-workshop-grid">
        <EditorContent />
        <BoardContent />
      </div>
    </LoadingRegion>
  );
}

export function ViewerLoading() {
  return (
    <LoadingRegion label="Đang dựng mô hình 3D" className="sk-viewer">
      <div className="sk-card sk-viewer-card">
        <div className="sk-viewer-toolbar">
          <Skeleton width="32%" height={18} />
          <Skeleton width={100} height={30} />
        </div>
        <Skeleton className="sk-viewer-area" height={355} />
        <div className="sk-viewer-toolbar">
          <Skeleton width="43%" />
          <Skeleton width={74} height={30} />
        </div>
      </div>
    </LoadingRegion>
  );
}

export function AnswersLoading() {
  return (
    <LoadingRegion label="Đang tải thư viện luyện tập" className="sk-answers">
      <div className="sk-card">
        <Skeleton width="36%" height={23} />
        <div className="sk-metric-grid">
          {Array.from({ length: 4 }, (_, index) => (
            <div className="sk-metric" key={index}>
              <Skeleton width={58} height={58} />
              <Skeleton width="65%" height={18} />
            </div>
          ))}
        </div>
      </div>
      <CardGrid count={5} />
    </LoadingRegion>
  );
}

export function SupportLoading() {
  return (
    <LoadingRegion label="Đang tải hỗ trợ giảng dạy" className="sk-answers">
      <Skeleton width="28%" height={26} />
      <Skeleton width="38%" height={40} />
      <Table rows={4} />
    </LoadingRegion>
  );
}

export function AnalyticsLoading() {
  return (
    <LoadingRegion label="Đang tải thống kê" className="sk-analytics">
      <div className="sk-analytics-metrics">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="sk-card sk-lines">
            <Skeleton width="65%" />
            <Skeleton width="40%" height={32} />
            <Skeleton width="72%" height={11} />
          </div>
        ))}
      </div>
      <div className="sk-analytics-rankings">
        {[0, 1].map((index) => (
          <div className="sk-card sk-lines" key={index}>
            <Skeleton width="50%" height={20} />
            <Skeleton height={205} />
          </div>
        ))}
      </div>
      <div className="sk-analytics-rankings">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="sk-card sk-lines" key={index}>
            <Skeleton width="40%" height={19} />
            <Skeleton height={31} />
            <Skeleton width="83%" height={31} />
            <Skeleton width="60%" height={31} />
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

export function AccountLoading() {
  return (
    <span className="sk-region sk-account" role="status" aria-busy="true">
      <span className="sr-only">Đang tải tài khoản</span>
      <Skeleton width={100} height={16} />
      <Skeleton width={78} height={32} />
    </span>
  );
}

export function VideoCardLoading() {
  return (
    <div className="sk-region sk-card sk-video-card" aria-hidden="true">
      <Skeleton className="sk-video-poster" height="auto" />
      <div className="sk-lines">
        <Skeleton width="44%" height={11} />
        <Skeleton width="92%" height={18} />
        <Skeleton width="74%" height={18} />
        <Skeleton width="55%" height={13} />
      </div>
    </div>
  );
}

function AuthContent({ register }: { register: boolean }) {
  return (
    <div className="sk-auth">
      <Brand variant="coding-space" />
      <div className="sk-card sk-auth-card">
        <Skeleton width={64} height={5} />
        <Skeleton width="76%" height={32} />
        <Lines count={2} />
        {!register && (
          <div className="sk-auth-tabs">
            <Skeleton height={31} />
            <Skeleton height={31} />
          </div>
        )}
        {Array.from({ length: register ? 4 : 2 }, (_, index) => (
          <div className="sk-auth-field" key={index}>
            <Skeleton width="43%" />
            <Skeleton height={44} />
          </div>
        ))}
        <Skeleton height={46} />
        <Skeleton width="65%" />
        <Skeleton width="71%" />
      </div>
    </div>
  );
}

function LearningContent({
  mentor,
  workshop,
}: {
  mentor: boolean;
  workshop: boolean;
}) {
  return (
    <div className="sk-course-page">
      <CourseNav mentor={mentor} />
      <div className="sk-course-content">
        <Skeleton width="min(340px, 80%)" height={16} />
        {workshop ? (
          <WorkshopLoading />
        ) : (
          <>
            <Skeleton className="sk-banner" height={220} />
            <div className="sk-heading-row">
              <Skeleton width="28%" height={23} />
              <Skeleton width={126} height={36} />
            </div>
            <CardGrid count={4} />
          </>
        )}
      </div>
    </div>
  );
}

function PublicContent({ kind }: { kind: "home" | "courses" | "roadmap" }) {
  return (
    <div className="sk-public">
      <Header home={kind === "home"} />
      <main className="sk-public-content">
        {kind === "home" ? (
          <div className="sk-home-hero">
            <div className="sk-hero-copy">
              <Skeleton width="55%" height={16} />
              <Skeleton width="92%" height={46} />
              <Skeleton width="74%" height={46} />
              <Lines count={3} />
              <div className="sk-heading-row">
                <Skeleton width="46%" height={46} />
                <Skeleton width="42%" height={46} />
              </div>
            </div>
            <Skeleton className="sk-home-visual" height={340} />
          </div>
        ) : (
          <div className="sk-page-heading">
            <Skeleton width="22%" />
            <Skeleton width="54%" height={36} />
            {kind === "roadmap" && <Skeleton width="70%" />}
          </div>
        )}
        {kind === "courses" && (
          <Skeleton className="sk-course-feature" height={270} />
        )}
        {kind === "roadmap" && (
          <div className="sk-roadmap-tabs">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} height={48} />
            ))}
          </div>
        )}
        <div className="sk-heading-row">
          <Skeleton width="32%" height={26} />
          <Skeleton width={116} height={35} />
        </div>
        <CardGrid count={kind === "roadmap" ? 3 : 4} />
      </main>
    </div>
  );
}

export function PageLoading({ kind = "home" }: { kind?: PageKind }) {
  return (
    <LoadingRegion className={"sk-page sk-page-" + kind}>
      {kind === "admin" ? (
        <AdminContent />
      ) : kind === "auth" || kind === "register" ? (
        <AuthContent register={kind === "register"} />
      ) : kind === "learning" || kind === "mentor" || kind === "workshop" ? (
        <LearningContent
          mentor={kind === "mentor"}
          workshop={kind === "workshop"}
        />
      ) : (
        <PublicContent kind={kind} />
      )}
    </LoadingRegion>
  );
}
