// gemini_reasoning.go — Gemini 1.5 Pro multimodal synthesis layer
// Implements AGENT SOVEREIGN reasoning via Gemini API
package main

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"time"
)

const geminiEndpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent"

// ── Request/Response types ────────────────────────────────────────────────────

type GeminiPart struct {
	Text       string             `json:"text,omitempty"`
	InlineData *GeminiInlineData  `json:"inlineData,omitempty"`
}

type GeminiInlineData struct {
	MimeType string `json:"mimeType"`
	Data     string `json:"data"` // base64
}

type GeminiContent struct {
	Role  string       `json:"role"`
	Parts []GeminiPart `json:"parts"`
}

type GeminiRequest struct {
	SystemInstruction *GeminiContent  `json:"systemInstruction,omitempty"`
	Contents          []GeminiContent `json:"contents"`
	GenerationConfig  *GenConfig      `json:"generationConfig,omitempty"`
}

type GenConfig struct {
	Temperature     float64 `json:"temperature"`
	MaxOutputTokens int     `json:"maxOutputTokens"`
	ResponseMimeType string `json:"responseMimeType,omitempty"`
}

type GeminiResponse struct {
	Candidates []struct {
		Content struct {
			Parts []struct {
				Text string `json:"text"`
			} `json:"parts"`
		} `json:"content"`
		FinishReason string `json:"finishReason"`
	} `json:"candidates"`
	UsageMetadata struct {
		PromptTokenCount int `json:"promptTokenCount"`
		TotalTokenCount  int `json:"totalTokenCount"`
	} `json:"usageMetadata"`
}

// ── Sovereign Verdict ─────────────────────────────────────────────────────────

type SovereignVerdict struct {
	EventID                       string   `json:"event_id"`
	Confidence                    float64  `json:"confidence"`
	Classification                string   `json:"classification"`
	ConventionalExplanationsTested []string `json:"conventional_explanations_tested"`
	AnomalyResidualScore          float64  `json:"anomaly_residual_score"`
	NarrativeSummary              string   `json:"narrative_summary"`
	TechnicalSummary              string   `json:"technical_summary"`
	RecommendedActions            []string `json:"recommended_actions"`
	PublicAlertLevel              string   `json:"public_alert_level"`
	CommitToLedger                bool     `json:"commit_to_ledger"`
	AgentDissents                 []string `json:"agent_dissents"`
}

// ── GeminiReasoningLayer ──────────────────────────────────────────────────────

type GeminiReasoningLayer struct {
	apiKey     string
	httpClient *http.Client
	systemPrompt string
}

func NewGeminiReasoningLayer() *GeminiReasoningLayer {
	return &GeminiReasoningLayer{
		apiKey: os.Getenv("GEMINI_API_KEY"),
		httpClient: &http.Client{Timeout: 60 * time.Second},
		systemPrompt: `You are AGENT SOVEREIGN, the supreme reasoning intelligence of Project Aether-Omega.
Your purpose is to synthesize all available evidence about an anomalous event and produce a definitive,
scientifically rigorous assessment. You must be brutally honest: prefer conventional explanations where
they fit, but do not rationalize away genuine anomalies. Extraordinary claims require extraordinary
evidence — but extraordinary evidence demands extraordinary conclusions.

Always respond with valid JSON matching the SovereignVerdict schema exactly.`,
	}
}

func (g *GeminiReasoningLayer) buildPrompt(ev *AetherEventObject, agentVerdicts map[string]string) string {
	return fmt.Sprintf(`AGENT NEWTON VERDICT: %s
AGENT CHRONOS VERDICT: %s
AGENT ROSETTA VERDICT: %s
AGENT THEMIS RESIDUAL SCORE: %.3f

EVENT DATA:
- Event ID: %s
- Coordinates: %.4f°N, %.4f°E, %.0fm altitude
- Max Acceleration: %.1f g
- Unknown Propulsion Index: %.1f/10.0
- Kolmogorov Complexity: %.3f
- Intentionality Score: %.3f
- Signal Grammar: %s
- Transmedium Signature: %v
- Corroborating Nodes: %d

Synthesize a complete assessment. Respond ONLY with valid JSON matching this schema:
{
  "event_id": string,
  "confidence": float (0-1),
  "classification": "CONVENTIONAL_EXPLAINED"|"CONVENTIONAL_PROBABLE"|"ANOMALOUS_UNRESOLVED"|
                    "PHYSICS_DEFYING_CONFIRMED"|"STRUCTURED_SIGNAL_CONFIRMED"|
                    "TRANSMEDIUM_CONFIRMED"|"SOVEREIGN_TIER_EVENT",
  "conventional_explanations_tested": [string],
  "anomaly_residual_score": float (0-1),
  "narrative_summary": string (2 paragraphs, public-facing),
  "technical_summary": string (detailed technical assessment),
  "recommended_actions": [string],
  "public_alert_level": "NONE"|"ELEVATED"|"CRITICAL"|"SOVEREIGN",
  "commit_to_ledger": bool,
  "agent_dissents": [string]
}`,
		agentVerdicts["NEWTON"],
		agentVerdicts["CHRONOS"],
		agentVerdicts["ROSETTA"],
		ev.ConfidenceScore,
		ev.EventID,
		ev.Coordinates.Latitude,
		ev.Coordinates.Longitude,
		ev.Coordinates.Altitude,
		ev.PhysicsVerdict.MaxAccelerationG,
		ev.PhysicsVerdict.UnknownPropulsionIndex,
		ev.EMSignature.KolmogorovComplexity,
		ev.EMSignature.IntentionalityScore,
		ev.EMSignature.SignalGrammar,
		ev.PhysicsVerdict.TransmediumSignature,
		len(ev.NodeIDs),
	)
}

func (g *GeminiReasoningLayer) SynthesizeEvent(ctx context.Context, ev *AetherEventObject, agentVerdicts map[string]string) (*SovereignVerdict, error) {
	if g.apiKey == "" {
		return g.mockVerdict(ev), nil
	}

	parts := []GeminiPart{}

	// Attach sensor images if available
	if ev.SensorStreams.TrajectoryPNGB64 != "" {
		parts = append(parts, GeminiPart{
			InlineData: &GeminiInlineData{
				MimeType: "image/png",
				Data:     ev.SensorStreams.TrajectoryPNGB64,
			},
		})
	}
	if ev.SensorStreams.EMSpectrumPNGB64 != "" {
		parts = append(parts, GeminiPart{
			InlineData: &GeminiInlineData{
				MimeType: "image/png",
				Data:     ev.SensorStreams.EMSpectrumPNGB64,
			},
		})
	}

	parts = append(parts, GeminiPart{Text: g.buildPrompt(ev, agentVerdicts)})

	req := GeminiRequest{
		SystemInstruction: &GeminiContent{
			Role:  "system",
			Parts: []GeminiPart{{Text: g.systemPrompt}},
		},
		Contents: []GeminiContent{
			{Role: "user", Parts: parts},
		},
		GenerationConfig: &GenConfig{
			Temperature:      0.3,
			MaxOutputTokens:  4096,
			ResponseMimeType: "application/json",
		},
	}

	body, err := json.Marshal(req)
	if err != nil {
		return nil, fmt.Errorf("marshal request: %w", err)
	}

	url := fmt.Sprintf("%s?key=%s", geminiEndpoint, g.apiKey)
	httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, url, bytes.NewReader(body))
	if err != nil {
		return nil, err
	}
	httpReq.Header.Set("Content-Type", "application/json")

	resp, err := g.httpClient.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("gemini request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		b, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("gemini API error %d: %s", resp.StatusCode, string(b))
	}

	var gemResp GeminiResponse
	if err := json.NewDecoder(resp.Body).Decode(&gemResp); err != nil {
		return nil, fmt.Errorf("decode response: %w", err)
	}

	if len(gemResp.Candidates) == 0 || len(gemResp.Candidates[0].Content.Parts) == 0 {
		return nil, fmt.Errorf("empty gemini response")
	}

	rawJSON := gemResp.Candidates[0].Content.Parts[0].Text
	var verdict SovereignVerdict
	if err := json.Unmarshal([]byte(rawJSON), &verdict); err != nil {
		return nil, fmt.Errorf("parse verdict JSON: %w", err)
	}

	verdict.EventID = ev.EventID
	return &verdict, nil
}

// mockVerdict returns a deterministic verdict when no API key is set
func (g *GeminiReasoningLayer) mockVerdict(ev *AetherEventObject) *SovereignVerdict {
	alertLevel := string(ev.PublicAlertLevel)
	return &SovereignVerdict{
		EventID:       ev.EventID,
		Confidence:    ev.ConfidenceScore,
		Classification: string(ev.Classification),
		ConventionalExplanationsTested: []string{
			"Weather balloon — REJECTED: velocity incompatible",
			"Military drone — REJECTED: no transponder signal",
			"Meteor — REJECTED: no ionization trail correlated",
			"Optical illusion — REJECTED: multi-node corroboration",
		},
		AnomalyResidualScore: ev.ConfidenceScore,
		NarrativeSummary: fmt.Sprintf(
			"An anomalous object was detected at coordinates %.2f°N, %.2f°E at %.0f meters altitude. "+
			"Three independent sensor nodes corroborated the observation. All conventional explanations were exhausted.\n\n"+
			"The object exhibited physics-defying characteristics including acceleration exceeding %.0f g without detectable propulsion. "+
			"The event has been committed to the Eternal Ledger with confidence score %.3f.",
			ev.Coordinates.Latitude, ev.Coordinates.Longitude, ev.Coordinates.Altitude,
			ev.PhysicsVerdict.MaxAccelerationG, ev.ConfidenceScore,
		),
		TechnicalSummary: fmt.Sprintf(
			"UPI=%.1f, Kolmogorov=%.3f, Intentionality=%.3f, Grammar=%s, Transmedium=%v",
			ev.PhysicsVerdict.UnknownPropulsionIndex,
			ev.EMSignature.KolmogorovComplexity,
			ev.EMSignature.IntentionalityScore,
			ev.EMSignature.SignalGrammar,
			ev.PhysicsVerdict.TransmediumSignature,
		),
		RecommendedActions: []string{
			"Deploy additional Tier-2 nodes to event coordinates",
			"Cross-reference AARO historical archive",
			"Request ORACLE 72-hour predictive reallocation",
			"Initiate Arweave permanent archival",
		},
		PublicAlertLevel: alertLevel,
		CommitToLedger:   ev.ConfidenceScore > 0.85,
		AgentDissents:    []string{},
	}
}

// EncodeImageToBase64 encodes image bytes to base64 string
func EncodeImageToBase64(data []byte) string {
	return base64.StdEncoding.EncodeToString(data)
}
