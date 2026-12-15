# Exit Door expansion B — Jupiter quotes nhiều token (2026-12-14)

## Trạng thái: HOÀN THÀNH 40/40 ở lượt retry chiều 14/12 (xem mục cuối). Lượt đầu dừng ở 3/40 vì HTTP 429 — chỉ là lịch sử chạy, không phải kết quả nộp.

- Rule chốt trước: quote TẤT CẢ token đã chấm điểm có mint + giá snapshot, bán $10,000 sang USDC, chỉ quote (GET lite-api.jup.ag/swap/v1/quote, slippageBps=50), không giao dịch/ví. Cả 40/40 token đủ mint + giá.
- Lần chạy 1: Solana RPC getTokenSupply timeout ngay token đầu, 0 kết quả.
- Lần chạy 2 (bắt đầu 2026-12-14T07:09:46.231Z): lấy decimals qua Jupiter tokens search + quote, giãn 400–700ms. Được 3 quote, đến bước decimals của MPLX thì lite-api.jup.ag trả **HTTP 429**. Theo quy tắc rate-limit (429 = hard stop với provider đó trong lượt này, không retry/không lách endpoint/giảm nhịp), đã dừng hẳn, không gọi Jupiter thêm. Đây là giới hạn tạm thời của API free/lite, không phải lỗi token.
- Dữ liệu thô: `jupiter-many-2026-12-14.json` (3 quote, lưu tăng dần nên không mất), script `jupiter_many.mjs`, log `jupiter-many.log`.
- Lưu ý đơn vị: `priceImpactPct` của Jupiter là phân số (0.014 = 1.4%); bảng dưới dùng `priceImpactPercent = raw x 100`. Shortfall so với $10,000 danh nghĩa trộn lẫn lệch giá snapshot-vs-live với impact/phí.

## 3 quote đã lấy được (đều bucket ratio >50)

| Token | Ratio volume/exit-depth | outUsdc | Shortfall | Price impact | Route | RequestedAt (UTC) |
|---|---:|---:|---:|---:|---|---|
| META | 302.44 | $9,842.06 | $157.94 (1.579%) | 1.1091% | MetaDAO:83% + Meteora:12% + Omnipair:5% | 2026-12-14T07:09:47.307Z |
| FIGHT | 104.61 | $8,161.76 | $1,838.24 (18.382%) | 6.4864% | Meteora DLMM:100% | 2026-12-14T07:09:48.948Z |
| ZBCN | 102.00 | $9,964.71 | $35.29 (0.353%) | 0.9575% | Meteora DLMM:33% + Whirlpool:53% + BisonFi:100% + Meteora DLMM:14% | 2026-12-14T07:09:50.655Z |

Nhận xét duy nhất rút được: ngay trong nhóm ratio >50, impact $10k dao động 0.96%–6.49% (FIGHT cao gấp ~6.8 lần ZBCN dù ratio gần nhau 104.61 vs 102.00) — ratio là tín hiệu sàng lọc, không phải bằng chứng bán $10k khó/dễ.

## Tương quan + bucket (n=3, KHÔNG dùng được để kết luận)

- Spearman ratio vs impact: +0.500 (n=3)
- Pearson log10(ratio) vs log10(impact): -0.421 (n=3)
- Pearson log10(ratio) vs impact: -0.461 (n=3)
- Ba số trên chỉ là phép tính máy móc trên 3 điểm cùng một bucket; dấu còn mâu thuẫn nhau. Không đưa vào bài nộp.

| Bucket ratio | Token trong snapshot | Đã quote | Median impact | No-route/lỗi |
|---|---:|---:|---:|---:|
| <2 | 6 (WCT, VIRTUAL, BONK, PYTH, GALA, ORDI) | 0 | — | — |
| 2–5 | 11 | 0 | — | — |
| 5–10 | 9 | 0 | — | — |
| 10–50 | 8 | 0 | — | — |
| >50 | 6 (META, FIGHT, ZBCN, MPLX, VINE, SOON) | 3 | 1.1091% | 0/3 (0%) |

## Cách chạy tiếp ở lượt sau (đề xuất cho parent)

1. Bỏ hẳn Jupiter tokens search cho decimals (đó là endpoint dính 429 và nhân đôi số call Jupiter): lấy decimals từ Solana RPC getTokenSupply như script gốc `jupiter_quotes.mjs`, timeout dài + retry mạng, hoặc cache decimals sẵn một lần.
2. Chỉ còn 1 call Jupiter/token, giãn nhịp rộng hơn (ví dụ >=2–3 giây/quote, tổng ~2 phút cho 40 token) để tránh 429 của lite API.
3. Quote lại cả 40 trong cùng một cửa sổ thời gian cho nhất quán (3 quote trên lúc 07:09 UTC sẽ cũ dần), hoặc tối thiểu quote nốt 37 token còn lại và ghi rõ hai mốc thời gian.
4. Sau khi đủ dữ liệu mới tính Spearman, Pearson log, median impact + tỉ lệ no-route theo 5 bucket như bảng khung trên.

## Retry chiều 14/12: HOÀN THÀNH 40/40
Quote lại cả 40 token trong một cửa sổ gần như đồng thời (07:30:09–07:33:44Z), giãn nhịp, decimals từ Solana RPC, $10k sang USDC, chỉ quote. Kết quả: 30 quote thành công, 10 thất bại — phân loại theo nguyên văn lỗi Jupiter, không gộp thành "không bán được":
- **5 no-route** ("No routes found"): TNSR, ZAMA, PORTAL, CHZ, WOO.
- **4 not-tradable** ("token is not tradable" — mint không được Jupiter hỗ trợ/đã delist, khác bản chất với thiếu thanh khoản): RIF, CITY, FXION, ORDI.
- **1 partial route** (route không consume hết amount): GALA.
Headline đúng: 5–6/40 không có route Solana đầy đủ ở $10k, cộng 4 mint not-tradable báo riêng.
- Spearman ratio vs price impact: +0.23 (n=30) — yếu. Ratio là tín hiệu sàng lọc, không dự đoán tốt impact từng token.
- Median impact theo bucket ratio: <2: 2.48% (4 ok/2 fail); 2–5: 0.70% (9/2); 5–10: 17.03% (6/3); 10–50: 2.27% (5/3); >50: 1.87% (6/0). Không đơn điệu.
- 14/30 quote impact >2%, 9/30 >5%. Đuôi cực đoan báo bằng shortfall (outUsdc so với $10,000 danh nghĩa): C98 out $1,237 (shortfall 87.6%; price impact Jupiter trả về là 100%, không khớp out-amount nên không trình bày là mất 100%), BAT out $3,461 (shortfall 65.4%, impact 65.5%), SOON out $6,596 (shortfall 34.0%).
- Kết luận: rủi ro thoát thật nằm ở (a) nhóm no-route/partial, (b) đuôi shortfall cực đoan ở token ratio trung bình, không phải ratio cao nhất. Dữ liệu: jupiter-many-retry-2026-12-14.json.
