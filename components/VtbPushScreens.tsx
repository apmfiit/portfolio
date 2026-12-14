import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import { PushBell } from "./PushBell";
import styles from "./VtbPushScreens.module.css";

const assets = "/images/cases/vtb-push-onboarding/web";
type IconName = "status" | "back" | "bell" | "methods" | "device" | "mobile" | "close"
  | "system-status" | "system-title" | "system-app" | "system-label" | "system-hint" | "system-nav";

function box(left: number, top: number, width?: number, height?: number): CSSProperties {
  return { position: "absolute", left, top, width, height };
}

function Art({ name, x, y, w, h, part, label }: {
  name: IconName; x: number; y: number; w: number; h: number; part?: string; label?: string;
}) {
  return <svg style={box(x, y, w, h)} data-part={part} aria-hidden={!label} aria-label={label} role={label ? "img" : undefined}>
    <use href={`${assets}/screen-parts.svg#${name}`} width={w} height={h} />
  </svg>;
}

export function StatusBar() {
  return <Art name="status" part="status" x={0} y={0} w={360} h={52} />;
}

function Header({ title }: { title: string }) {
  return <div className={styles.header}>
    <Art name="back" x={16} y={72} w={20} h={20} />
    <span className={styles.navTitle}>{title}</span>
  </div>;
}

function Text({ x = 84, y, w = 256, variant = "body", part, children }: {
  x?: number; y: number; w?: number; variant?: "body" | "subtitle" | "heading" | "roomy" | "link";
  part?: string; children: ReactNode;
}) {
  return <span data-part={part} className={styles[variant]} style={box(x, y, w)}>{children}</span>;
}

function Tile({ y, name, children }: { y: number; name?: IconName; children?: ReactNode }) {
  return <span className={styles.tile} style={box(20, y, 48, 48)}>
    {name && <Art name={name} x={12} y={12} w={24} h={24} />}
    {children}
  </span>;
}

export function MenuScreen() {
  return <div className={styles.screen}>
    <Header title="Уведомления" />
    <div className={styles.bottomCard} style={{ top: 120 }} />
    <span data-part="row-press" className={styles.rowPress} />
    <Tile y={140} name="bell" />
    <Text y={140}>Уведомления об операциях</Text>
    <Text y={164} variant="subtitle">Расходы и поступления по всем вашим картам</Text>
    <Tile y={220} name="methods" />
    <Text y={224}>Способы уведомлений</Text>
    <Text y={248} variant="subtitle">Пуши, подключенные устройства</Text>
  </div>;
}

function InAppSettings({ top }: { top: number }) {
  return <div className={styles.bottomCard} style={{ top }}>
    <Text x={20} y={20} w={320} variant="heading">В приложении</Text>
    <Tile y={76} name="mobile" />
    <Text y={76} w={204} variant="roomy">Просматривать до входа в ВТБ Онлайн</Text>
    <Text y={128} w={204} variant="subtitle">Уведомления будут доступны без авторизации</Text>
    <div className={styles.appSwitch} />
  </div>;
}

export function MethodsScreen({ enabled }: { enabled: boolean }) {
  return <div className={styles.screen}>
    <Header title="Способы уведомлений" />
    <div className={styles.methodsCard} style={{ height: enabled ? 264 : 196 }} />
    <Text x={20} y={140} w={320} variant="heading">Пуш-уведомления</Text>
    <Tile y={196}><span data-part="bell" style={box(12, 12, 24, 24)}><PushBell enabled={enabled} /></span></Tile>
    <Text y={196} w={252}>{enabled ? "Уведомления подключены" : "Уведомления отключены"}</Text>
    {enabled ? <>
      <Text y={228} part="link" variant="link">Как отключить</Text>
      <Text x={20} y={276} w={320} variant="subtitle">Подключенные устройства</Text>
      <Tile y={304} name="device" />
      <Text y={308}>Samsung S25</Text>
      <span className={styles.dot} data-part="dot"><i data-part="pulse" /></span>
      <Text x={96} y={332} w={220} variant="subtitle">Этот телефон</Text>
    </> : <>
      <Text y={220} w={252} variant="subtitle">Разрешите пуши в настройках устройства</Text>
      <Text y={264} part="link" variant="link">Перейти в настройки</Text>
    </>}
    <InAppSettings top={enabled ? 392 : 324} />
  </div>;
}

export function AndroidScreen() {
  return <div className={`${styles.screen} ${styles.android}`}>
    <Art name="system-status" part="status" x={0} y={0} w={360} h={52} />
    <Art name="system-title" x={0} y={65} w={360} h={50} label="Уведомления приложений" />
    <Art name="system-app" x={19} y={131} w={110} h={38} label="ВТБ" />
    <div className={styles.permissionCard} />
    <Art name="system-label" x={30} y={205} w={240} h={24} label="Разрешение уведомлений" />
    <span data-part="track" className={styles.androidTrack} />
    <span data-part="thumb" className={styles.androidThumb} />
    <Art name="system-hint" part="hint" x={20} y={265} w={320} h={38} label="Все уведомления от этого приложения заблокированы" />
    <Art name="system-nav" x={0} y={744} w={360} h={56} />
  </div>;
}

const instructions = [
  "Перейдите в настройки телефона → Приложения",
  "Выберите в списке приложений ВТБ",
  "Нажмите на уведомления и отключите их",
];

export function HelpSheet() {
  return <div className={`${styles.screen} ${styles.sheetLayer}`}>
    <div className={styles.sheet}>
      <span className={styles.sheetHandle} />
      <Text x={20} y={24} w={280} variant="heading">Как отключить уведомления</Text>
      <Art name="close" x={320} y={28} w={20} h={20} />
      <Image src={`${assets}/android-guide.webp`} alt="" aria-hidden="true" unoptimized width={320} height={160} className={styles.guide} />
      <ol className={styles.steps}>
        {instructions.map((text, i) => <li key={text}><span aria-hidden="true">{i + 1}.</span>{text}</li>)}
      </ol>
      <div className={styles.confirm} data-part="confirm">Понятно</div>
      <span className={styles.homeBar} />
    </div>
  </div>;
}
