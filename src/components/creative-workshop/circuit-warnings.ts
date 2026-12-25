import {
  boardFor,
  gpio,
  label,
  mate,
  names,
  powerPins,
  terminal,
  type Cable,
  type Circuit,
  type Item,
} from "./circuit";

export type WarningSeverity = "danger" | "warning";

export type WireWarning = {
  severity: WarningSeverity;
  title: string;
  detail: string;
  hint: string;
};

export type CircuitWarning = {
  id: string;
  itemId: number;
  itemLabel: string;
  severity: WarningSeverity;
  title: string;
  detail: string;
  hint: string;
  wireIndex?: number;
};

export type CircuitDiagnosis = {
  warnings: CircuitWarning[];
  itemSeverity: Record<number, WarningSeverity>;
  badLinks: number[];
  dangerCount: number;
  warningCount: number;
};

export type CircuitContextSummary = {
  items: string[];
  linkCount: number;
  activeSession?: string;
};

export type CircuitAlertBridge = {
  wireWarning: WireWarning | null;
  alertSeq: number;
  diagnosis: CircuitDiagnosis;
  circuitContext: CircuitContextSummary;
  panelOpen: boolean;
  openPanel: () => void;
  closePanel: () => void;
  dismissWireWarning: () => void;
  selectItem: (itemId: number) => void;
  removeWire: (wireIndex: number) => void;
};

const POWER_SET = new Set<string>(powerPins);

function isBoard(item: Item) {
  return item.kind < 2;
}

function needs5V(item: Item) {
  return item.kind === 5 || item.kind === 6;
}

function parseKey(key: string): [number, string] {
  const [rawId, pin = ""] = key.split(":");
  return [Number(rawId), pin];
}

function findLinkIndex(links: Cable[], key: string): number {
  return links.findIndex((wire) => wire.includes(key));
}

function pairMatches(pinA: string, pinB: string, pairs: string[]) {
  return pairs.some(
    (expected) =>
      expected === `${pinA}:${pinB}` || expected === `${pinB}:${pinA}`,
  );
}

/**
 * Validates a wire connection attempt between two pins on the 3D bench.
 * Returns a structured warning if the connection is unsafe or invalid, or null if valid.
 */
export function validateWireAttempt(
  circuit: Circuit,
  startKey: string,
  endKey: string,
): WireWarning | null {
  const [aId, aPin] = parseKey(startKey);
  const [bId, bPin] = parseKey(endKey);
  const itemA = circuit.items.find((item) => item.id === aId);
  const itemB = circuit.items.find((item) => item.id === bId);
  if (!itemA || !itemB) return null;

  // 1. Same component connections
  if (aId === bId) {
    if (
      itemA.kind === 3 &&
      pairMatches(aPin, bPin, ["D1:IN1", "D2:IN2"])
    ) {
      // Valid internal rain plate wire — still check duplicate occupancy below
    } else if (itemA.kind === 5 && pairMatches(aPin, bPin, ["Echo:R1"])) {
      // Valid ultrasonic divider input — still check duplicate occupancy below
    } else if (isBoard(itemA)) {
      if (POWER_SET.has(aPin) && POWER_SET.has(bPin)) {
        return {
          severity: "danger",
          title: `Nguy hiểm chập nguồn (${aPin} ↔ ${bPin})!`,
          detail:
            "Không được nối trực tiếp 3V, 5V và GND với nhau — trên mạch thật sẽ gây đoản mạch làm nóng hoặc hỏng bo.",
          hint: "Hãy nối chân nguồn từ bo tới đúng chân VCC hoặc GND của linh kiện.",
        };
      }
      if (
        (aPin === "5V" && gpio.includes(bPin)) ||
        (bPin === "5V" && gpio.includes(aPin))
      ) {
        return {
          severity: "danger",
          title: `Quá áp 5V vào chân tín hiệu (${aPin} ↔ ${bPin})!`,
          detail:
            "Chân tín hiệu micro:bit chỉ chịu tối đa 3,3V. Đưa 5V trực tiếp vào chân GPIO sẽ làm hỏng bo thật.",
          hint: "Chỉ nối 5V tới chân VCC của linh kiện dùng nguồn 5V (HC-SR04 hoặc Servo).",
        };
      }
      return {
        severity: "warning",
        title: "Không nối hai chân trên cùng bo điều khiển",
        detail: `Chân ${aPin} và ${bPin} nằm trên cùng ${label(itemA)}.`,
        hint: "Hãy chọn một chân trên bo và một chân trên đèn, cảm biến hoặc servo.",
      };
    } else if (itemA.kind === 3) {
      if (pairMatches(aPin, bPin, ["D1:IN2", "D2:IN1"])) {
        return {
          severity: "warning",
          title: "Nối lệch cặp dây tấm dò mưa",
          detail: "Hai dây tấm dò nên nối đúng cặp D1 → IN1 và D2 → IN2.",
          hint: "Nối D1 tới IN1 và D2 tới IN2 trên mạch cảm biến mưa.",
        };
      }
      return {
        severity: "warning",
        title: "Sai cặp chân trên cảm biến mưa",
        detail:
          "Chỉ hai chân D1, D2 của tấm dò mới nối vào IN1, IN2 trên mạch điều khiển.",
        hint: "Nối D1 → IN1, D2 → IN2; còn GND, VCC và DO nối về IObit.",
      };
    } else if (itemA.kind === 5) {
      if (aPin === "Echo" || bPin === "Echo") {
        return {
          severity: "danger",
          title: "Sai mạch cầu chia áp HC-SR04!",
          detail:
            "Chân Echo (5V) phải nối vào đầu R1 của cầu chia áp để hạ mức tín hiệu xuống ~3,0V.",
          hint: "Nối Echo → R1, nối R2 → GND trên IObit, rồi nối OUT → chân tín hiệu (như P1).",
        };
      }
      return {
        severity: "warning",
        title: "Sai cặp chân trên HC-SR04",
        detail:
          "Trên cảm biến siêu âm chỉ có cặp Echo → R1 được nối trực tiếp với nhau.",
        hint: "Các chân còn lại (GND, VCC, Trig, R2, OUT) cần nối về IObit.",
      };
    } else {
      return {
        severity: "warning",
        title: "Không thể nối hai chân trên cùng linh kiện",
        detail: `Hai chân ${aPin} và ${bPin} cùng thuộc ${label(itemA)}.`,
        hint: "Chọn một chân trên linh kiện này và một chân tương ứng trên bo điều khiển.",
      };
    }
  } else {
    // 2. Two boards connected together
    if (isBoard(itemA) && isBoard(itemB)) {
      if (itemA.kind !== itemB.kind) {
        return {
          severity: "warning",
          title: "Không dùng dây nối micro:bit với IObit",
          detail:
            "micro:bit gắn trực tiếp vào khe cắm trên IObit chứ không nối bằng dây jumper.",
          hint: "Hãy kéo micro:bit thả lên khe đen của IObit để lắp ghép hai bo.",
        };
      }
      return {
        severity: "warning",
        title: "Không nối dây trực tiếp giữa hai bo",
        detail: "Mỗi dây cần nối giữa một bo điều khiển và một linh kiện.",
        hint: "Chọn một chân trên bo và một chân trên đèn, cảm biến hoặc servo.",
      };
    }

    // 3. Two non-board parts connected directly
    if (!isBoard(itemA) && !isBoard(itemB)) {
      return {
        severity: "warning",
        title: "Không nối trực tiếp hai linh kiện với nhau",
        detail: `${label(itemA)} và ${label(itemB)} cần được cấp nguồn và điều khiển qua bo IObit / micro:bit.`,
        hint: "Hãy nối dây từ từng linh kiện về chân tương ứng trên bo điều khiển.",
      };
    }

    // 4. Board <-> Component validation
    const [boardItem, boardPin, partItem, partPin] = isBoard(itemA)
      ? [itemA, aPin, itemB, bPin]
      : [itemB, bPin, itemA, aPin];

    // 4a. HC-SR04 Echo connected directly to board (5V hazard!)
    if (partItem.kind === 5 && partPin === "Echo") {
      return {
        severity: "danger",
        title: "Nguy hiểm quá áp Echo 5V!",
        detail:
          "Chân Echo của HC-SR04 xuất tín hiệu 5V — nối thẳng vào micro:bit có thể làm hỏng chân GPIO 3,3V.",
        hint: "Nối Echo → R1 trên cầu chia áp, R2 → GND rồi lấy OUT nối về chân tín hiệu (như P1).",
      };
    }

    // 4b. HC-SR04 R1 connected directly to board
    if (partItem.kind === 5 && partPin === "R1") {
      return {
        severity: "warning",
        title: "R1 là đầu vào cầu chia áp",
        detail: "Chân R1 dùng để nhận tín hiệu từ Echo, không nối lên bo.",
        hint: "Nối Echo → R1, nối R2 → GND và nối OUT → chân tín hiệu (P1).",
      };
    }

    // 4c. Rain sensor probe pins (D1/D2/IN1/IN2) connected to board
    if (
      partItem.kind === 3 &&
      ["D1", "D2", "IN1", "IN2"].includes(partPin)
    ) {
      return {
        severity: "warning",
        title: `Chân ${partPin} không nối lên bo điều khiển`,
        detail:
          "D1, D2 và IN1, IN2 chỉ dùng để nối tấm dò mưa với mạch điều khiển của cảm biến.",
        hint: "Nối D1 → IN1, D2 → IN2; còn IObit nối với GND, VCC (3V) và DO.",
      };
    }

    // 4d. Traffic light: G (Green) confused with GND, or R/Y/G connected to 3V/5V
    if (partItem.kind === 2 && ["R", "Y", "G"].includes(partPin)) {
      if (boardPin === "GND" && partPin === "G") {
        return {
          severity: "danger",
          title: "Nhầm chân G (đèn xanh) với GND!",
          detail:
            "Chân G trên Đèn giao thông là đèn Xanh (Green), KHÔNG phải chân nối đất GND.",
          hint: "Nối chân GND của đèn vào GND hàng đen; nối chân G vào chân tín hiệu (như P0).",
        };
      }
      if (boardPin === "3V" || boardPin === "5V") {
        return {
          severity: "danger",
          title: `Không nối đèn ${partPin} vào nguồn ${boardPin}!`,
          detail:
            "Các chân R, Y, G cần tín hiệu điều khiển từ P0, P1, P2 — cấp nguồn trực tiếp có thể làm cháy LED hoặc đèn sáng mãi không tắt được.",
          hint: "Nối P2 → R (đỏ), P1 → Y (vàng), P0 → G (xanh).",
        };
      }
      if (boardPin === "GND") {
        return {
          severity: "warning",
          title: `Nhầm chân tín hiệu ${partPin} với GND`,
          detail: `Chân ${partPin} điều khiển màu đèn, cần nối tới chân tín hiệu P0, P1 hoặc P2.`,
          hint: "Nối chân GND của đèn vào GND của bo; nối R, Y, G vào P2, P1, P0.",
        };
      }
    }

    // 4e. Reverse polarity (GND <-> VCC or 3V/5V <-> GND)
    if (boardPin === "GND" && partPin === "VCC") {
      return {
        severity: "danger",
        title: "Ngược cực nguồn (GND ↔ VCC)!",
        detail: `Nối GND vào VCC của ${label(partItem)} gây ngược cực, có thể làm hỏng linh kiện trên mạch thật.`,
        hint: `Nối GND → GND và nối VCC → ${needs5V(partItem) ? "5V" : "3V"}.`,
      };
    }
    if ((boardPin === "3V" || boardPin === "5V") && partPin === "GND") {
      return {
        severity: "danger",
        title: `Ngược cực nguồn (${boardPin} ↔ GND)!`,
        detail: `Không được nối nguồn dương ${boardPin} vào chân GND của ${label(partItem)}.`,
        hint: `Nối chân GND của ${label(partItem)} vào chân GND trên ${label(boardItem)}.`,
      };
    }

    // 4f. HC-SR04 R2 connected to 3V/5V or GPIO instead of GND
    if (partItem.kind === 5 && partPin === "R2" && boardPin !== "GND") {
      return {
        severity: boardPin === "5V" || boardPin === "3V" ? "danger" : "warning",
        title: "Đầu R2 của cầu chia áp phải nối GND!",
        detail: `Nối R2 vào ${boardPin} khiến cầu chia áp không hạ được điện áp Echo xuống ~3V.`,
        hint: "Hãy nối R2 → GND trên IObit.",
      };
    }

    // 4g. Wrong supply voltage to VCC (5V to 3V sensor OR 3V to 5V device)
    if (partPin === "VCC") {
      if (boardPin === "5V" && !needs5V(partItem)) {
        return {
          severity: "danger",
          title: `Quá áp 5V cho ${names[partItem.kind]}!`,
          detail: `${names[partItem.kind]} sử dụng nguồn 3,3V — cấp 5V có thể làm hỏng cảm biến và đưa điện áp cao về chân tín hiệu DO.`,
          hint: `Hãy nối chân VCC của ${label(partItem)} vào chân 3V.`,
        };
      }
      if (boardPin === "3V" && needs5V(partItem)) {
        return {
          severity: "warning",
          title: `Thiếu áp nguồn cho ${names[partItem.kind]}`,
          detail: `${names[partItem.kind]} cần nguồn 5V giả lập trên IObit — chân 3V không đủ áp để hoạt động ổn định.`,
          hint: `Hãy nối chân VCC của ${label(partItem)} vào chân 5V trên IObit.`,
        };
      }
      if (gpio.includes(boardPin)) {
        return {
          severity: "warning",
          title: `Không cấp nguồn VCC từ chân tín hiệu ${boardPin}`,
          detail:
            "Chân tín hiệu (P0, P1, P2...) chỉ dùng để đọc/ghi tín hiệu, không dùng để nuôi nguồn cho linh kiện.",
          hint: `Nối VCC của ${label(partItem)} vào chân ${needs5V(partItem) ? "5V" : "3V"}.`,
        };
      }
    }

    // 4h. GND pin of part connected to GPIO
    if (partPin === "GND" && gpio.includes(boardPin)) {
      return {
        severity: "warning",
        title: `Chân GND không nối vào chân tín hiệu ${boardPin}`,
        detail: `Mọi linh kiện phải nối chung chân GND về chân GND của bo điều khiển.`,
        hint: `Nối GND của ${label(partItem)} vào chân GND trên ${label(boardItem)}.`,
      };
    }

    // 4i. Signal pin of part connected to 5V / 3V / GND
    if (POWER_SET.has(boardPin) && !["VCC", "GND", "R2"].includes(partPin)) {
      if (boardPin === "5V") {
        return {
          severity: "danger",
          title: `Quá áp 5V vào chân tín hiệu ${partPin}!`,
          detail: `Chân ${partPin} của ${label(partItem)} là chân tín hiệu, không được cấp nguồn 5V trực tiếp.`,
          hint: `Hãy nối ${partPin} vào một chân tín hiệu (P0, P1, P2...) trên bo.`,
        };
      }
      return {
        severity: "warning",
        title: `Nhầm chân ${boardPin} với chân tín hiệu ${partPin}`,
        detail: `Chân ${partPin} của ${label(partItem)} cần nối vào chân tín hiệu để trao đổi dữ liệu với micro:bit.`,
        hint: "Chọn một chân tín hiệu (P0, P1, P2...) trên IObit hoặc micro:bit.",
      };
    }
  }

  // 5. Pin already occupied check (board power pins can fan out to multiple devices)
  for (const key of [startKey, endKey]) {
    const [id, pin] = parseKey(key);
    const owner = circuit.items.find((item) => item.id === id);
    const canShare = owner && isBoard(owner) && POWER_SET.has(pin);
    if (!canShare && circuit.links.some((wire) => wire.includes(key))) {
      return {
        severity: "warning",
        title: `Chân ${pin} đã có dây nối`,
        detail:
          "Mỗi chân tín hiệu chỉ nên nối một dây để tránh xung đột hoặc sai lệch tín hiệu.",
        hint: "Chọn lại hai đầu dây cũ để tháo ra, hoặc dùng nút 'Tháo dây cuối' trước khi nối mới.",
      };
    }
  }

  return null;
}

/**
 * Diagnoses the full circuit currently placed on the 3D bench.
 * Reports missing wires, wrong voltage/polarity on existing wires, undocked IObit, and unmounted mechanical parts.
 */
export function diagnoseCircuit(circuit: Circuit): CircuitDiagnosis {
  const warnings: CircuitWarning[] = [];
  const itemSeverity: Record<number, WarningSeverity> = {};
  const badLinkSet = new Set<number>();

  function pushWarning(warning: CircuitWarning) {
    warnings.push(warning);
    const prev = itemSeverity[warning.itemId];
    if (!prev || warning.severity === "danger") {
      itemSeverity[warning.itemId] = warning.severity;
    }
    if (warning.wireIndex !== undefined && warning.wireIndex >= 0) {
      badLinkSet.add(warning.wireIndex);
    }
  }

  // Check IObit boards that have wires attached but no micro:bit docked
  for (const io of circuit.items.filter((item) => item.kind === 0)) {
    const hasDocked = circuit.items.some(
      (board) => board.kind === 1 && board.dock === io.id,
    );
    const hasWires = circuit.links.some((wire) =>
      wire.some((key) => key.startsWith(`${io.id}:`)),
    );
    if (!hasDocked && hasWires) {
      pushWarning({
        id: `undocked-${io.id}`,
        itemId: io.id,
        itemLabel: label(io),
        severity: "warning",
        title: "IObit chưa lắp micro:bit",
        detail: `${label(io)} đã có dây nối nhưng chưa gắn bo micro:bit lên khe cắm.`,
        hint: "Kéo micro:bit thả khớp vào khe đen của IObit.",
      });
    }
  }

  // Check each electronic component (lamp, rain, IR, ultrasonic, servo)
  for (const part of circuit.items.filter(
    (item) => item.kind >= 2 && item.kind <= 6,
  )) {
    const partLabel = label(part);
    const endKey = (pin: string) => mate(circuit.links, terminal(part.id, pin));
    const linkIdx = (pin: string) =>
      findLinkIndex(circuit.links, terminal(part.id, pin));

    const gndEnd = endKey("GND");
    const [gndTargetId, gndTargetPin] = gndEnd ? parseKey(gndEnd) : [0, ""];
    const base = circuit.items.find(
      (item) => item.id === gndTargetId && isBoard(item),
    );
    const board = base ? boardFor(circuit, base) : undefined;

    if (!gndEnd) {
      pushWarning({
        id: `no-gnd-${part.id}`,
        itemId: part.id,
        itemLabel: partLabel,
        severity: "warning",
        title: "Thiếu dây nối GND chung",
        detail: `${partLabel} chưa được nối chân GND về bo điều khiển.`,
        hint: "Nối chân GND của linh kiện vào chân GND (hàng đen) trên IObit hoặc micro:bit.",
      });
    } else if (!base || gndTargetPin !== "GND") {
      pushWarning({
        id: `bad-gnd-${part.id}`,
        itemId: part.id,
        itemLabel: partLabel,
        severity: "danger",
        title: "Dây GND nối sai chân!",
        detail: `Chân GND của ${partLabel} đang nối sai vào #${gndEnd}.`,
        hint: "Tháo dây sai và nối GND vào chân GND trên bo điều khiển.",
        wireIndex: linkIdx("GND"),
      });
    } else if (!board) {
      pushWarning({
        id: `gnd-no-board-${part.id}`,
        itemId: part.id,
        itemLabel: partLabel,
        severity: "warning",
        title: "Bo IObit chưa có micro:bit",
        detail: `${partLabel} đang nối GND vào ${label(base)}, nhưng bo này chưa lắp micro:bit.`,
        hint: "Kéo micro:bit đặt vào khe cắm trên IObit.",
      });
    }

    const pinOnBase = (pin: string) => {
      const target = endKey(pin);
      if (!target) return { connected: false, sameBase: false, targetPin: "", target: "" };
      const [id, name] = parseKey(target);
      return {
        connected: true,
        sameBase: base ? id === base.id : false,
        targetPin: name,
        target,
      };
    };

    // Traffic light (kind === 2)
    if (part.kind === 2) {
      const legs = [
        { pin: "R", name: "R (Đỏ)", suggested: "P2" },
        { pin: "Y", name: "Y (Vàng)", suggested: "P1" },
        { pin: "G", name: "G (Xanh)", suggested: "P0" },
      ];
      const missingLegs: string[] = [];
      for (const leg of legs) {
        const info = pinOnBase(leg.pin);
        if (!info.connected) {
          missingLegs.push(`${leg.name} → ${leg.suggested}`);
        } else if (base && !info.sameBase) {
          pushWarning({
            id: `cross-board-${part.id}-${leg.pin}`,
            itemId: part.id,
            itemLabel: partLabel,
            severity: "warning",
            title: `Chân ${leg.pin} nối lệch bo`,
            detail: `Chân ${leg.pin} của ${partLabel} không nối cùng bo với dây GND (${label(base)}).`,
            hint: `Nối ${leg.pin} vào chân tín hiệu trên cùng ${label(base)}.`,
            wireIndex: linkIdx(leg.pin),
          });
        } else if (base && !gpio.includes(info.targetPin)) {
          pushWarning({
            id: `bad-leg-${part.id}-${leg.pin}`,
            itemId: part.id,
            itemLabel: partLabel,
            severity: "danger",
            title: `Chân ${leg.name} nối sai vào ${info.targetPin}!`,
            detail:
              leg.pin === "G" && info.targetPin === "GND"
                ? "Chân G là đèn Xanh, không phải GND."
                : `Chân ${leg.name} phải nối vào chân tín hiệu thay vì ${info.targetPin}.`,
            hint: `Tháo dây sai và nối ${leg.pin} → ${leg.suggested}.`,
            wireIndex: linkIdx(leg.pin),
          });
        }
      }
      if (missingLegs.length > 0) {
        pushWarning({
          id: `missing-legs-${part.id}`,
          itemId: part.id,
          itemLabel: partLabel,
          severity: "warning",
          title: `Thiếu ${missingLegs.length} dây tín hiệu đèn`,
          detail: `Còn thiếu: ${missingLegs.join(", ")}.`,
          hint: "Nối đủ cả 3 chân R, Y, G tới 3 chân tín hiệu (P2, P1, P0).",
        });
      }
      continue;
    }

    // Servo (kind === 6)
    if (part.kind === 6) {
      const vcc = pinOnBase("VCC");
      if (!vcc.connected) {
        pushWarning({
          id: `no-vcc-${part.id}`,
          itemId: part.id,
          itemLabel: partLabel,
          severity: "warning",
          title: "Thiếu nguồn 5V cho Servo",
          detail: `${partLabel} chưa nối chân VCC tới nguồn 5V.`,
          hint: "Nối VCC của Servo vào chân 5V trên IObit.",
        });
      } else if (vcc.targetPin !== "5V" || (base && !vcc.sameBase)) {
        pushWarning({
          id: `bad-vcc-${part.id}`,
          itemId: part.id,
          itemLabel: partLabel,
          severity: vcc.targetPin === "GND" ? "danger" : "warning",
          title: `Sai chân nguồn VCC (${vcc.targetPin})`,
          detail: `Servo cần nguồn 5V trên cùng IObit với dây GND.`,
          hint: "Tháo dây VCC cũ và nối vào chân 5V trên IObit.",
          wireIndex: linkIdx("VCC"),
        });
      }

      const sig = pinOnBase("SIG");
      if (!sig.connected) {
        pushWarning({
          id: `no-sig-${part.id}`,
          itemId: part.id,
          itemLabel: partLabel,
          severity: "warning",
          title: "Thiếu dây tín hiệu SIG",
          detail: `${partLabel} chưa nối chân SIG để nhận góc xoay từ micro:bit.`,
          hint: "Nối SIG vào chân tín hiệu (như P2) trên cùng IObit.",
        });
      } else if ((base && !sig.sameBase) || !gpio.includes(sig.targetPin)) {
        pushWarning({
          id: `bad-sig-${part.id}`,
          itemId: part.id,
          itemLabel: partLabel,
          severity: "warning",
          title: "Chân SIG nối chưa đúng",
          detail: `Chân SIG của ${partLabel} đang nối vào #${sig.target}.`,
          hint: "Nối SIG vào một chân tín hiệu (P0, P1, P2...) trên cùng bo.",
          wireIndex: linkIdx("SIG"),
        });
      }
      continue;
    }

    // Sensors: Rain (3), IR (4), Ultrasonic (5)
    const isSonar = part.kind === 5;
    const expectedV = isSonar ? "5V" : "3V";
    const vcc = pinOnBase("VCC");
    if (!vcc.connected) {
      pushWarning({
        id: `no-vcc-${part.id}`,
        itemId: part.id,
        itemLabel: partLabel,
        severity: "warning",
        title: `Thiếu dây nguồn VCC (${expectedV})`,
        detail: `${partLabel} chưa nối chân VCC tới nguồn ${expectedV}.`,
        hint: `Nối VCC của ${partLabel} vào chân ${expectedV} trên bo điều khiển.`,
      });
    } else if (vcc.targetPin !== expectedV || (base && !vcc.sameBase)) {
      const overVoltage = !isSonar && vcc.targetPin === "5V";
      const reversePol = vcc.targetPin === "GND";
      pushWarning({
        id: `bad-vcc-${part.id}`,
        itemId: part.id,
        itemLabel: partLabel,
        severity: overVoltage || reversePol ? "danger" : "warning",
        title: overVoltage
          ? `Quá áp 5V cho ${names[part.kind]}!`
          : reversePol
            ? "Ngược cực nguồn VCC ↔ GND!"
            : `Sai nguồn VCC (cần ${expectedV})`,
        detail: overVoltage
          ? `${partLabel} dùng nguồn 3V — đang cắm nhầm vào 5V.`
          : `${partLabel} cần nối VCC vào chân ${expectedV} trên cùng bo với GND.`,
        hint: `Tháo dây VCC sai và nối lại vào chân ${expectedV}.`,
        wireIndex: linkIdx("VCC"),
      });
    }

    // Rain sensor probe wires D1->IN1, D2->IN2
    if (part.kind === 3) {
      const missingPairs: string[] = [];
      for (const n of ["1", "2"]) {
        const dEnd = endKey(`D${n}`);
        if (dEnd !== terminal(part.id, `IN${n}`)) {
          missingPairs.push(`D${n} → IN${n}`);
          if (dEnd) {
            badLinkSet.add(linkIdx(`D${n}`));
          }
        }
      }
      if (missingPairs.length > 0) {
        pushWarning({
          id: `rain-probe-${part.id}`,
          itemId: part.id,
          itemLabel: partLabel,
          severity: "warning",
          title: "Thiếu dây tấm dò mưa",
          detail: `Tấm dò chưa nối đúng vào mạch điều khiển: ${missingPairs.join(", ")}.`,
          hint: "Nối D1 → IN1 và D2 → IN2 ngay trên bộ cảm biến mưa.",
        });
      }
    }

    // Ultrasonic voltage divider (Echo->R1, R2->GND, Trig->GPIO, OUT->GPIO)
    if (isSonar) {
      const echoEnd = endKey("Echo");
      if (!echoEnd) {
        pushWarning({
          id: `sonar-echo-${part.id}`,
          itemId: part.id,
          itemLabel: partLabel,
          severity: "danger",
          title: "Thiếu cầu chia áp cho Echo",
          detail: "Chân Echo (5V) cần nối qua R1 trên cầu chia áp để hạ áp an toàn.",
          hint: "Nối Echo → R1, nối R2 → GND và lấy OUT nối về chân tín hiệu (như P1).",
        });
      } else if (echoEnd !== terminal(part.id, "R1")) {
        pushWarning({
          id: `sonar-echo-bad-${part.id}`,
          itemId: part.id,
          itemLabel: partLabel,
          severity: "danger",
          title: "Echo nối sai — nguy cơ quá áp 5V!",
          detail: `Chân Echo đang nối tới #${echoEnd} thay vì đầu R1 của cầu chia áp.`,
          hint: "Tháo dây Echo sai và nối Echo → R1.",
          wireIndex: linkIdx("Echo"),
        });
      }

      const r2 = pinOnBase("R2");
      if (!r2.connected) {
        pushWarning({
          id: `sonar-r2-${part.id}`,
          itemId: part.id,
          itemLabel: partLabel,
          severity: "danger",
          title: "Chưa nối R2 về GND",
          detail: "Thiếu dây R2 → GND khiến cầu chia áp không hạ được điện áp Echo.",
          hint: "Nối R2 trên cầu chia áp về chân GND trên IObit.",
        });
      } else if (r2.targetPin !== "GND" || (base && !r2.sameBase)) {
        pushWarning({
          id: `sonar-r2-bad-${part.id}`,
          itemId: part.id,
          itemLabel: partLabel,
          severity: "danger",
          title: "Dây R2 nối sai chân!",
          detail: `Đầu R2 phải nối về GND trên cùng bo với HC-SR04.`,
          hint: "Tháo dây R2 sai và nối R2 → GND.",
          wireIndex: linkIdx("R2"),
        });
      }

      const trig = pinOnBase("Trig");
      if (!trig.connected) {
        pushWarning({
          id: `sonar-trig-${part.id}`,
          itemId: part.id,
          itemLabel: partLabel,
          severity: "warning",
          title: "Thiếu dây tín hiệu Trig",
          detail: `${partLabel} chưa nối chân Trig phát sóng siêu âm.`,
          hint: "Nối Trig vào chân tín hiệu (như P0) trên IObit.",
        });
      } else if ((base && !trig.sameBase) || !gpio.includes(trig.targetPin)) {
        pushWarning({
          id: `sonar-trig-bad-${part.id}`,
          itemId: part.id,
          itemLabel: partLabel,
          severity: "warning",
          title: "Chân Trig nối chưa đúng",
          detail: `Chân Trig đang nối vào #${trig.target}.`,
          hint: "Nối Trig vào chân tín hiệu (như P0) trên cùng bo.",
          wireIndex: linkIdx("Trig"),
        });
      }
    }

    // Signal output pin: OUT (sonar) or DO (rain / IR)
    const sigPinName = isSonar ? "OUT" : "DO";
    const sig = pinOnBase(sigPinName);
    if (!sig.connected) {
      pushWarning({
        id: `no-sig-${part.id}`,
        itemId: part.id,
        itemLabel: partLabel,
        severity: "warning",
        title: `Thiếu dây tín hiệu ${sigPinName}`,
        detail: `${partLabel} chưa nối chân ${sigPinName} về micro:bit.`,
        hint: `Nối ${sigPinName} vào một chân tín hiệu (${isSonar ? "như P1" : "như P0"}) trên bo.`,
      });
    } else if ((base && !sig.sameBase) || !gpio.includes(sig.targetPin)) {
      pushWarning({
        id: `bad-sig-${part.id}`,
        itemId: part.id,
        itemLabel: partLabel,
        severity: sig.targetPin === "5V" ? "danger" : "warning",
        title: `Chân ${sigPinName} nối sai (${sig.targetPin})`,
        detail: `Chân ${sigPinName} phải nối vào chân tín hiệu (P0, P1, P2...) trên cùng bo với GND.`,
        hint: `Tháo dây cũ và nối ${sigPinName} vào chân tín hiệu phù hợp.`,
        wireIndex: linkIdx(sigPinName),
      });
    }
  }

  // Mechanical accessories: Door (8) / Barrier (9) not snapped to a Servo
  for (const mech of circuit.items.filter(
    (item) => item.kind === 8 || item.kind === 9,
  )) {
    if (!mech.drive) {
      pushWarning({
        id: `unmounted-${mech.id}`,
        itemId: mech.id,
        itemLabel: label(mech),
        severity: "warning",
        title: `${names[mech.kind]} chưa ghép trục Servo`,
        detail: `${label(mech)} cần gắn vào Servo để có thể đóng/mở khi chạy chương trình.`,
        hint: "Kéo bản lề/đầu thanh chắn lại gần Servo, hoặc chọn Servo trong mục Thử mạch.",
      });
    }
  }

  const dangerCount = warnings.filter((w) => w.severity === "danger").length;
  const warningCount = warnings.length - dangerCount;

  return {
    warnings,
    itemSeverity,
    badLinks: [...badLinkSet],
    dangerCount,
    warningCount,
  };
}
