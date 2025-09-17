import React, { useState, useCallback } from "react";
import {
  ChevronLeft,
  Plus,
  X,
  Save,
  Download,
  AlertTriangle,
  Shield,
  Target,
  Calculator,
  BarChart3,
} from "lucide-react";

export default function HouseOfQualityPage() {
  const [threats, setThreats] = useState([
    {
      id: 1,
      name: "Data Breach",
      likelihood: 7,
      impact: 9,
      ciaEffects: {
        confidentiality: true,
        integrity: false,
        availability: false,
      },
    },
    {
      id: 2,
      name: "Insider Threat",
      likelihood: 5,
      impact: 8,
      ciaEffects: {
        confidentiality: true,
        integrity: true,
        availability: false,
      },
    },
    {
      id: 3,
      name: "System Downtime",
      likelihood: 6,
      impact: 7,
      ciaEffects: {
        confidentiality: false,
        integrity: false,
        availability: true,
      },
    },
  ]);

  const [managementValues, setManagementValues] = useState([
    { id: 1, name: "Security Protocols", weight: 0 },
    { id: 2, name: "Staff Training", weight: 0 },
    { id: 3, name: "System Redundancy", weight: 0 },
    { id: 4, name: "Access Controls", weight: 0 },
  ]);

  const [relationships, setRelationships] = useState({});
  const [correlations, setCorrelations] = useState({});
  const [ciaRatings, setCiaRatings] = useState({
    confidentiality: 9,
    integrity: 8,
    availability: 7,
  });

  const [newThreat, setNewThreat] = useState({
    name: "",
    likelihood: 5,
    impact: 5,
    ciaEffects: {
      confidentiality: false,
      integrity: false,
      availability: false,
    },
  });
  const [newManagementValue, setNewManagementValue] = useState("");

  const addThreat = useCallback(() => {
    if (newThreat.name.trim()) {
      setThreats((prev) => [
        ...prev,
        {
          id: Date.now(),
          name: newThreat.name,
          likelihood: newThreat.likelihood,
          impact: newThreat.impact,
          ciaEffects: newThreat.ciaEffects,
        },
      ]);
      setNewThreat({
        name: "",
        likelihood: 5,
        impact: 5,
        ciaEffects: {
          confidentiality: false,
          integrity: false,
          availability: false,
        },
      });
    }
  }, [newThreat]);

  const addManagementValue = useCallback(() => {
    if (newManagementValue.trim()) {
      setManagementValues((prev) => [
        ...prev,
        {
          id: Date.now(),
          name: newManagementValue,
          weight: 0,
        },
      ]);
      setNewManagementValue("");
    }
  }, [newManagementValue]);

  const removeThreat = useCallback((id) => {
    setThreats((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const removeManagementValue = useCallback((id) => {
    setManagementValues((prev) => prev.filter((mv) => mv.id !== id));
  }, []);

  const updateRelationship = useCallback((threatId, valueId, strength) => {
    setRelationships((prev) => ({
      ...prev,
      [`${threatId}-${valueId}`]: strength,
    }));
  }, []);

  const updateCorrelation = useCallback((valueId1, valueId2, correlation) => {
    setCorrelations((prev) => ({
      ...prev,
      [`${Math.min(valueId1, valueId2)}-${Math.max(valueId1, valueId2)}`]:
        correlation,
    }));
  }, []);

  const getRelationshipStrength = (threatId, valueId) => {
    return relationships[`${threatId}-${valueId}`] || 0;
  };

  const getCorrelation = (valueId1, valueId2) => {
    if (valueId1 === valueId2) return 0;
    return (
      correlations[
        `${Math.min(valueId1, valueId2)}-${Math.max(valueId1, valueId2)}`
      ] || 0
    );
  };

  const calculateWeight = (valueId) => {
    let weight = 0;
    threats.forEach((threat) => {
      const relationship = getRelationshipStrength(threat.id, valueId);
      const threatScore = threat.likelihood * threat.impact;

      // Calculate CIA multiplier based on which CIA components this threat affects
      let ciaMultiplier = 0;
      let affectedCount = 0;
      if (threat.ciaEffects.confidentiality) {
        ciaMultiplier += ciaRatings.confidentiality;
        affectedCount++;
      }
      if (threat.ciaEffects.integrity) {
        ciaMultiplier += ciaRatings.integrity;
        affectedCount++;
      }
      if (threat.ciaEffects.availability) {
        ciaMultiplier += ciaRatings.availability;
        affectedCount++;
      }

      // Average the affected CIA values and normalize to 0-1 scale
      ciaMultiplier =
        affectedCount > 0 ? ciaMultiplier / affectedCount / 10 : 0;

      weight += relationship * threatScore * ciaMultiplier;
    });

    // Apply correlation effects
    let correlationEffect = 1;
    managementValues.forEach((otherValue) => {
      if (otherValue.id !== valueId) {
        const correlation = getCorrelation(valueId, otherValue.id);
        const otherValueBase = calculateBaseWeight(otherValue.id);
        if (correlation !== 0 && otherValueBase > 0) {
          correlationEffect += correlation * otherValueBase * 0.1; // 10% influence
        }
      }
    });

    return Math.round(weight * Math.max(0.1, correlationEffect) * 100) / 100;
  };

  const calculateBaseWeight = (valueId) => {
    let weight = 0;
    threats.forEach((threat) => {
      const relationship = getRelationshipStrength(threat.id, valueId);
      const threatScore = threat.likelihood * threat.impact;

      let ciaMultiplier = 0;
      let affectedCount = 0;
      if (threat.ciaEffects.confidentiality) {
        ciaMultiplier += ciaRatings.confidentiality;
        affectedCount++;
      }
      if (threat.ciaEffects.integrity) {
        ciaMultiplier += ciaRatings.integrity;
        affectedCount++;
      }
      if (threat.ciaEffects.availability) {
        ciaMultiplier += ciaRatings.availability;
        affectedCount++;
      }

      ciaMultiplier =
        affectedCount > 0 ? ciaMultiplier / affectedCount / 10 : 0;
      weight += relationship * threatScore * ciaMultiplier;
    });
    return weight;
  };

  const getMaxWeight = () => {
    return Math.max(...managementValues.map((v) => calculateWeight(v.id)), 1);
  };

  const getMaxThreatScore = () => {
    return Math.max(...threats.map((t) => t.likelihood * t.impact), 1);
  };

  const relationshipColors = {
    0: "bg-[#2A2A2A]",
    1: "bg-[#8B4513]", // weak - brown
    3: "bg-[#DAA520]", // medium - gold
    9: "bg-[#B8860B]", // strong - dark gold
  };

  const correlationColors = {
    0: "bg-[#2A2A2A]",
    1: "bg-[#228B22]", // positive - green
    "-1": "bg-[#8B0000]", // negative - dark red
  };

  return (
    <div className="min-h-screen bg-[#1A1A1A] font-crimson-text text-[#F5F5DC]">
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Crimson+Text:wght@400;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* Header */}
      <div className="bg-[#2A2A2A] border-b border-[#8B4513] px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <ChevronLeft className="w-6 h-6 text-[#DAA520] cursor-pointer hover:text-[#B8860B] transition-colors" />
            <h1 className="font-playfair font-bold text-2xl text-[#F5F5DC]">
              The Family's House of Quality
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <button className="bg-[#8B4513] text-[#F5F5DC] px-4 py-2 rounded hover:bg-[#A0522D] transition-colors flex items-center space-x-2">
              <Save className="w-4 h-4" />
              <span>Save Assessment</span>
            </button>
            <button className="bg-[#DAA520] text-[#1A1A1A] px-4 py-2 rounded hover:bg-[#B8860B] transition-colors flex items-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Left Sidebar - Threats */}
        <div className="w-80 bg-[#252525] border-r border-[#8B4513] p-6">
          <div className="mb-6">
            <div className="flex items-center space-x-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-[#DAA520]" />
              <h2 className="font-playfair font-semibold text-lg text-[#F5F5DC]">
                Threats
              </h2>
            </div>

            {/* Add New Threat */}
            <div className="mb-4 space-y-3 p-4 bg-[#2A2A2A] rounded border border-[#8B4513]">
              <input
                type="text"
                placeholder="Threat name..."
                value={newThreat.name}
                onChange={(e) =>
                  setNewThreat((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full bg-[#1A1A1A] border border-[#8B4513] rounded px-3 py-2 text-[#F5F5DC] placeholder-[#8B7355] focus:outline-none focus:border-[#DAA520]"
              />
              <div className="flex space-x-3">
                <div className="flex-1">
                  <label className="block text-xs text-[#DAA520] mb-1">
                    Likelihood (1-10)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={newThreat.likelihood}
                    onChange={(e) =>
                      setNewThreat((prev) => ({
                        ...prev,
                        likelihood: parseInt(e.target.value),
                      }))
                    }
                    className="w-full bg-[#1A1A1A] border border-[#8B4513] rounded px-3 py-2 text-[#F5F5DC] focus:outline-none focus:border-[#DAA520]"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs text-[#DAA520] mb-1">
                    Impact (1-10)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={newThreat.impact}
                    onChange={(e) =>
                      setNewThreat((prev) => ({
                        ...prev,
                        impact: parseInt(e.target.value),
                      }))
                    }
                    className="w-full bg-[#1A1A1A] border border-[#8B4513] rounded px-3 py-2 text-[#F5F5DC] focus:outline-none focus:border-[#DAA520]"
                  />
                </div>
              </div>

              {/* CIA Effects */}
              <div>
                <label className="block text-xs text-[#DAA520] mb-2">
                  Affects CIA Triad:
                </label>
                <div className="flex space-x-3">
                  {Object.entries(newThreat.ciaEffects).map(([key, value]) => (
                    <label
                      key={key}
                      className="flex items-center space-x-1 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) =>
                          setNewThreat((prev) => ({
                            ...prev,
                            ciaEffects: {
                              ...prev.ciaEffects,
                              [key]: e.target.checked,
                            },
                          }))
                        }
                        className="text-[#DAA520]"
                      />
                      <span className="text-[#F5F5DC] capitalize">
                        {key[0].toUpperCase()}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                onClick={addThreat}
                className="w-full bg-[#8B4513] text-[#F5F5DC] py-2 rounded hover:bg-[#A0522D] transition-colors flex items-center justify-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Threat</span>
              </button>
            </div>

            {/* Threats List */}
            <div className="space-y-2">
              {threats.map((threat) => {
                const threatScore = threat.likelihood * threat.impact;
                const maxScore = getMaxThreatScore();
                const barWidth = (threatScore / maxScore) * 100;

                return (
                  <div
                    key={threat.id}
                    className="p-3 bg-[#2A2A2A] rounded border border-[#8B4513] group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-[#F5F5DC] mb-1">
                          {threat.name}
                        </h3>
                        <div className="text-sm text-[#DAA520] mb-2">
                          L: {threat.likelihood} × I: {threat.impact} ={" "}
                          {threatScore}
                        </div>

                        {/* Threat Score Bar */}
                        <div className="mb-2">
                          <div className="w-full bg-[#1A1A1A] rounded-full h-2">
                            <div
                              className="bg-[#DAA520] h-2 rounded-full transition-all duration-300"
                              style={{ width: `${barWidth}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* CIA Effects */}
                        <div className="flex space-x-1 text-xs">
                          {Object.entries(threat.ciaEffects).map(
                            ([key, value]) =>
                              value && (
                                <span
                                  key={key}
                                  className="bg-[#8B4513] text-[#F5F5DC] px-1 py-0.5 rounded"
                                >
                                  {key[0].toUpperCase()}
                                </span>
                              ),
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => removeThreat(threat.id)}
                        className="opacity-0 group-hover:opacity-100 text-[#8B4513] hover:text-[#F5F5DC] transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CIA Ratings */}
          <div className="mt-8">
            <div className="flex items-center space-x-2 mb-4">
              <Shield className="w-5 h-5 text-[#DAA520]" />
              <h2 className="font-playfair font-semibold text-lg text-[#F5F5DC]">
                CIA Triad
              </h2>
            </div>
            <div className="space-y-4 p-4 bg-[#2A2A2A] rounded border border-[#8B4513]">
              {Object.entries(ciaRatings).map(([key, value]) => (
                <div key={key}>
                  <label className="block text-sm text-[#DAA520] mb-2 capitalize">
                    {key} (1-10)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={value}
                    onChange={(e) =>
                      setCiaRatings((prev) => ({
                        ...prev,
                        [key]: parseInt(e.target.value),
                      }))
                    }
                    className="w-full"
                  />
                  <div className="text-right text-[#F5F5DC] text-sm">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content - Matrix */}
        <div className="flex-1 p-6">
          {/* Correlation Matrix (Roof) */}
          <div className="mb-6">
            <h2 className="font-playfair font-semibold text-xl text-[#F5F5DC] mb-2">
              Management Value Correlations
            </h2>
            <p className="text-[#8B7355] text-sm mb-4">
              Click cells to set correlations: 0 (None), 1 (Positive), -1
              (Negative)
            </p>

            <div className="overflow-auto mb-8">
              <table className="border-collapse">
                <thead>
                  <tr>
                    <th className="w-32"></th>
                    {managementValues.map((value) => (
                      <th
                        key={value.id}
                        className="min-w-24 p-2 text-[#F5F5DC] text-center text-xs"
                      >
                        <div className="transform -rotate-45 origin-center whitespace-nowrap">
                          {value.name}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {managementValues.map((value1, i) => (
                    <tr key={value1.id}>
                      <td className="p-2 text-[#F5F5DC] text-xs font-semibold">
                        {value1.name}
                      </td>
                      {managementValues.map((value2, j) => {
                        if (i >= j) {
                          return <td key={value2.id} className="w-6 h-6"></td>;
                        }
                        const correlation = getCorrelation(
                          value1.id,
                          value2.id,
                        );
                        return (
                          <td
                            key={value2.id}
                            className={`w-6 h-6 border border-[#8B4513] cursor-pointer text-center text-[#F5F5DC] text-xs ${correlationColors[correlation]} hover:opacity-80 transition-opacity`}
                            onClick={() => {
                              const nextCorrelation =
                                correlation === 0
                                  ? 1
                                  : correlation === 1
                                    ? -1
                                    : 0;
                              updateCorrelation(
                                value1.id,
                                value2.id,
                                nextCorrelation,
                              );
                            }}
                          >
                            {correlation === 1
                              ? "+"
                              : correlation === -1
                                ? "−"
                                : ""}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="font-playfair font-semibold text-xl text-[#F5F5DC] mb-2">
              Relationship Matrix
            </h2>
            <p className="text-[#8B7355] text-sm">
              Click cells to set relationship strength: 0 (None), 1 (Weak), 3
              (Medium), 9 (Strong)
            </p>
          </div>

          <div className="overflow-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="w-64 p-3 bg-[#2A2A2A] border border-[#8B4513] text-left text-[#F5F5DC]">
                    Threats / Management Values
                  </th>
                  {managementValues.map((value) => (
                    <th
                      key={value.id}
                      className="min-w-32 p-3 bg-[#2A2A2A] border border-[#8B4513] text-[#F5F5DC] text-center"
                    >
                      <div className="transform -rotate-45 origin-center whitespace-nowrap">
                        {value.name}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {threats.map((threat) => (
                  <tr key={threat.id}>
                    <td className="p-3 bg-[#252525] border border-[#8B4513] text-[#F5F5DC]">
                      <div className="font-semibold">{threat.name}</div>
                      <div className="text-sm text-[#DAA520]">
                        Risk Score: {threat.likelihood * threat.impact}
                      </div>
                    </td>
                    {managementValues.map((value) => {
                      const strength = getRelationshipStrength(
                        threat.id,
                        value.id,
                      );
                      return (
                        <td
                          key={value.id}
                          className={`p-3 border border-[#8B4513] cursor-pointer text-center text-[#F5F5DC] ${relationshipColors[strength]} hover:opacity-80 transition-opacity`}
                          onClick={() => {
                            const nextStrength =
                              strength === 0
                                ? 1
                                : strength === 1
                                  ? 3
                                  : strength === 3
                                    ? 9
                                    : 0;
                            updateRelationship(
                              threat.id,
                              value.id,
                              nextStrength,
                            );
                          }}
                        >
                          {strength > 0 && (
                            <div className="font-bold text-lg">
                              {strength === 1
                                ? "●"
                                : strength === 3
                                  ? "◐"
                                  : "●"}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="bg-[#2A2A2A]">
                  <td className="p-3 border border-[#8B4513] text-[#DAA520] font-semibold">
                    Calculated Weights
                  </td>
                  {managementValues.map((value) => (
                    <td
                      key={value.id}
                      className="p-3 border border-[#8B4513] text-center text-[#F5F5DC] font-bold"
                    >
                      {calculateWeight(value.id)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Sidebar - Management Values */}
        <div className="w-80 bg-[#252525] border-l border-[#8B4513] p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Target className="w-5 h-5 text-[#DAA520]" />
            <h2 className="font-playfair font-semibold text-lg text-[#F5F5DC]">
              Management Values
            </h2>
          </div>

          {/* Add New Management Value */}
          <div className="mb-4 space-y-3 p-4 bg-[#2A2A2A] rounded border border-[#8B4513]">
            <input
              type="text"
              placeholder="Management value name..."
              value={newManagementValue}
              onChange={(e) => setNewManagementValue(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-[#8B4513] rounded px-3 py-2 text-[#F5F5DC] placeholder-[#8B7355] focus:outline-none focus:border-[#DAA520]"
            />
            <button
              onClick={addManagementValue}
              className="w-full bg-[#8B4513] text-[#F5F5DC] py-2 rounded hover:bg-[#A0522D] transition-colors flex items-center justify-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Value</span>
            </button>
          </div>

          {/* Management Values List */}
          <div className="space-y-2">
            {managementValues.map((value) => {
              const weight = calculateWeight(value.id);
              const maxWeight = getMaxWeight();
              const barWidth = maxWeight > 0 ? (weight / maxWeight) * 100 : 0;

              return (
                <div
                  key={value.id}
                  className="p-3 bg-[#2A2A2A] rounded border border-[#8B4513] group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-[#F5F5DC] mb-1">
                        {value.name}
                      </h3>
                      <div className="text-sm text-[#DAA520] flex items-center space-x-2 mb-2">
                        <Calculator className="w-3 h-3" />
                        <span>Weight: {weight}</span>
                      </div>

                      {/* Weight Bar */}
                      <div className="mb-2">
                        <div className="w-full bg-[#1A1A1A] rounded-full h-2">
                          <div
                            className="bg-[#B8860B] h-2 rounded-full transition-all duration-300"
                            style={{ width: `${barWidth}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => removeManagementValue(value.id)}
                      className="opacity-0 group-hover:opacity-100 text-[#8B4513] hover:text-[#F5F5DC] transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legends */}
          <div className="mt-8 space-y-4">
            {/* Relationship Legend */}
            <div className="p-4 bg-[#2A2A2A] rounded border border-[#8B4513]">
              <h3 className="font-semibold text-[#F5F5DC] mb-3">
                Relationship Strength
              </h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-[#2A2A2A] border border-[#8B4513] rounded"></div>
                  <span className="text-sm text-[#8B7355]">0 - None</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-[#8B4513] rounded flex items-center justify-center text-[#F5F5DC]">
                    ●
                  </div>
                  <span className="text-sm text-[#8B7355]">1 - Weak</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-[#DAA520] rounded flex items-center justify-center text-[#1A1A1A]">
                    ◐
                  </div>
                  <span className="text-sm text-[#8B7355]">3 - Medium</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-[#B8860B] rounded flex items-center justify-center text-[#F5F5DC]">
                    ●
                  </div>
                  <span className="text-sm text-[#8B7355]">9 - Strong</span>
                </div>
              </div>
            </div>

            {/* Correlation Legend */}
            <div className="p-4 bg-[#2A2A2A] rounded border border-[#8B4513]">
              <h3 className="font-semibold text-[#F5F5DC] mb-3">
                Correlations
              </h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-[#2A2A2A] border border-[#8B4513] rounded"></div>
                  <span className="text-sm text-[#8B7355]">None</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-[#228B22] rounded flex items-center justify-center text-[#F5F5DC]">
                    +
                  </div>
                  <span className="text-sm text-[#8B7355]">Positive</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-[#8B0000] rounded flex items-center justify-center text-[#F5F5DC]">
                    −
                  </div>
                  <span className="text-sm text-[#8B7355]">Negative</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .font-crimson-text {
          font-family: 'Crimson Text', Georgia, serif;
        }
        .font-playfair {
          font-family: 'Playfair Display', Georgia, serif;
        }
        
        input[type="range"] {
          background: #2A2A2A;
          border-radius: 5px;
          outline: none;
          -webkit-appearance: none;
          height: 6px;
        }
        
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #DAA520;
          cursor: pointer;
          border: 2px solid #8B4513;
        }
        
        input[type="range"]::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #DAA520;
          cursor: pointer;
          border: 2px solid #8B4513;
        }
      `}</style>
    </div>
  );
}
