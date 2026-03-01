"""Decision tree definitions for emergency types."""

DECISION_TREES = {
    "fainting": {
        "initial_action": "Check person immediately",
        "questions": [
            {
                "id": "breathing",
                "question": "Is the person breathing?",
                "yes_action": {
                    "instruction": "Turn person on their side now",
                    "next_question": "conscious"
                },
                "no_action": {
                    "instruction": "Call 911. Start CPR immediately",
                    "terminal": True,
                    "critical": True
                }
            },
            {
                "id": "conscious",
                "question": "Are they regaining consciousness?",
                "yes_action": {
                    "instruction": "Lay them flat. Raise legs 12 inches",
                    "next_question": "injury"
                },
                "no_action": {
                    "instruction": "Call 911. Check breathing every 30 seconds",
                    "terminal": True,
                    "critical": True
                }
            },
            {
                "id": "injury",
                "question": "Did they hit their head when falling?",
                "yes_action": {
                    "instruction": "Call 911. Do not move them",
                    "terminal": True,
                    "critical": True
                },
                "no_action": {
                    "instruction": "Keep them flat 10 minutes. Loosen clothing",
                    "terminal": True
                }
            }
        ]
    },
    "bleeding": {
        "initial_action": "Check bleeding severity now",
        "questions": [
            {
                "id": "severe",
                "question": "Is blood spurting or won't stop with pressure?",
                "yes_action": {
                    "instruction": "Call 911. Press cloth on wound. Do not remove",
                    "next_question": "soaking"
                },
                "no_action": {
                    "instruction": "Press clean cloth on wound for 10 minutes",
                    "next_question": "stopped"
                }
            },
            {
                "id": "soaking",
                "question": "Is blood soaking through the cloth?",
                "yes_action": {
                    "instruction": "Stack more cloth on top. Press harder",
                    "next_question": "limb"
                },
                "no_action": {
                    "instruction": "Keep pressing. Raise area above heart",
                    "next_question": "limb"
                }
            },
            {
                "id": "limb",
                "question": "Is bleeding from an arm or leg?",
                "yes_action": {
                    "instruction": "Raise limb above heart. Keep pressing",
                    "terminal": True
                },
                "no_action": {
                    "instruction": "Keep pressing. Watch for pale skin, coldness, rapid pulse",
                    "terminal": True
                }
            },
            {
                "id": "stopped",
                "question": "Has bleeding stopped after 10 minutes?",
                "yes_action": {
                    "instruction": "Wash with water. Apply antibiotic. Bandage",
                    "terminal": True
                },
                "no_action": {
                    "instruction": "Call 911. Keep pressing. Do not lift cloth",
                    "terminal": True,
                    "critical": True
                }
            }
        ]
    },
    "choking": {
        "initial_action": "Check if they can breathe",
        "questions": [
            {
                "id": "coughing",
                "question": "Can they cough or make sounds?",
                "yes_action": {
                    "instruction": "Tell them to cough hard",
                    "next_question": "clearing"
                },
                "no_action": {
                    "instruction": "Call 911. Start Heimlich now",
                    "next_question": "heimlich"
                }
            },
            {
                "id": "clearing",
                "question": "Is coughing clearing the obstruction?",
                "yes_action": {
                    "instruction": "Keep them coughing until object clears",
                    "terminal": True
                },
                "no_action": {
                    "instruction": "Start Heimlich now",
                    "next_question": "heimlich"
                }
            },
            {
                "id": "heimlich",
                "question": "Is person conscious?",
                "yes_action": {
                    "instruction": "Stand behind them. Fist above navel. Thrust upward sharply. Repeat",
                    "next_question": "cleared"
                },
                "no_action": {
                    "instruction": "Lay them down. Start chest compressions",
                    "terminal": True,
                    "critical": True
                }
            },
            {
                "id": "cleared",
                "question": "Did object come out?",
                "yes_action": {
                    "instruction": "Sit them down. Watch breathing. Get medical check",
                    "terminal": True
                },
                "no_action": {
                    "instruction": "Keep doing Heimlich. If they pass out, start CPR",
                    "terminal": True,
                    "critical": True
                }
            }
        ]
    },
    "chest_pain": {
        "initial_action": "Check for heart attack",
        "questions": [
            {
                "id": "crushing",
                "question": "Is pain crushing, squeezing, or radiating to arm/jaw?",
                "yes_action": {
                    "instruction": "Call 911. Possible heart attack. Sit them down",
                    "next_question": "aspirin",
                    "critical": True
                },
                "no_action": {
                    "instruction": "Sit them down. Watch symptoms",
                    "next_question": "breathing"
                }
            },
            {
                "id": "aspirin",
                "question": "Is aspirin available and no allergy?",
                "yes_action": {
                    "instruction": "Give them 325mg aspirin to chew. Loosen clothing",
                    "next_question": "conscious"
                },
                "no_action": {
                    "instruction": "Loosen clothing. Keep them still",
                    "next_question": "conscious"
                }
            },
            {
                "id": "conscious",
                "question": "Is person still conscious and breathing?",
                "yes_action": {
                    "instruction": "Watch them until ambulance comes. Note symptom start time",
                    "terminal": True
                },
                "no_action": {
                    "instruction": "Start CPR. Continue until ambulance arrives",
                    "terminal": True,
                    "critical": True
                }
            },
            {
                "id": "breathing",
                "question": "Is pain with shortness of breath or sweating?",
                "yes_action": {
                    "instruction": "Call 911. Sit them upright",
                    "terminal": True,
                    "critical": True
                },
                "no_action": {
                    "instruction": "Rest 15 minutes. Call doctor if pain continues",
                    "terminal": True
                }
            }
        ]
    },
    "seizure": {
        "initial_action": "Clear dangerous objects",
        "questions": [
            {
                "id": "active",
                "question": "Is seizure currently happening?",
                "yes_action": {
                    "instruction": "Move hard and sharp objects away. Note time",
                    "next_question": "duration"
                },
                "no_action": {
                    "instruction": "Turn them on their side. Check breathing",
                    "next_question": "breathing"
                }
            },
            {
                "id": "duration",
                "question": "Has seizure lasted more than 5 minutes?",
                "yes_action": {
                    "instruction": "Call 911. Seizure lasting too long",
                    "terminal": True,
                    "critical": True
                },
                "no_action": {
                    "instruction": "Cushion head. Do not hold them down. Nothing in mouth",
                    "next_question": "stopped"
                }
            },
            {
                "id": "stopped",
                "question": "Has seizure stopped?",
                "yes_action": {
                    "instruction": "Turn them on their side. Stay with them",
                    "next_question": "breathing"
                },
                "no_action": {
                    "instruction": "Call 911 if still seizing past 5 minutes total",
                    "terminal": True,
                    "critical": True
                }
            },
            {
                "id": "breathing",
                "question": "Is person breathing normally?",
                "yes_action": {
                    "instruction": "Let them rest. No food or water until alert",
                    "terminal": True
                },
                "no_action": {
                    "instruction": "Call 911. Give rescue breaths. Check pulse",
                    "terminal": True,
                    "critical": True
                }
            }
        ]
    },
    "fire": {
        "initial_action": "Get out now",
        "questions": [
            {
                "id": "exit_blocked",
                "question": "Is your exit path blocked by fire or smoke?",
                "yes_action": {
                    "instruction": "Find another exit. Feel door before opening. Close doors behind you",
                    "next_question": "trapped"
                },
                "no_action": {
                    "instruction": "Call 911 while leaving. Alert others. Exit now",
                    "next_question": "smoke"
                }
            },
            {
                "id": "trapped",
                "question": "Are you trapped with no exit?",
                "yes_action": {
                    "instruction": "Call 911. Seal door gaps with cloth. Go to window. Signal for help",
                    "terminal": True,
                    "critical": True
                },
                "no_action": {
                    "instruction": "Move to exit. Crawl if smoke",
                    "next_question": "smoke"
                }
            },
            {
                "id": "smoke",
                "question": "Is there heavy smoke?",
                "yes_action": {
                    "instruction": "Crawl below smoke. Cover mouth with cloth",
                    "next_question": "out"
                },
                "no_action": {
                    "instruction": "Go to exit quickly. Close doors",
                    "next_question": "out"
                }
            },
            {
                "id": "out",
                "question": "Are you safely outside?",
                "yes_action": {
                    "instruction": "Stay out. Do not reenter. Meet at meeting point. Call 911",
                    "terminal": True
                },
                "no_action": {
                    "instruction": "Exit now. Leave everything",
                    "terminal": True,
                    "critical": True
                }
            }
        ]
    },
    "allergic_reaction": {
        "initial_action": "Check severity now",
        "questions": [
            {
                "id": "severe",
                "question": "Difficulty breathing, swelling of throat/tongue, or dizziness?",
                "yes_action": {
                    "instruction": "Call 911. Severe allergic reaction",
                    "next_question": "epipen",
                    "critical": True
                },
                "no_action": {
                    "instruction": "Give Benadryl. Watch them closely",
                    "next_question": "worsening"
                }
            },
            {
                "id": "epipen",
                "question": "Is EpiPen available?",
                "yes_action": {
                    "instruction": "Use EpiPen on outer thigh. Hold 10 seconds",
                    "next_question": "improving"
                },
                "no_action": {
                    "instruction": "Lay them down. Raise legs. Wait for ambulance",
                    "next_question": "improving"
                }
            },
            {
                "id": "improving",
                "question": "Are symptoms improving?",
                "yes_action": {
                    "instruction": "Keep them lying down until ambulance arrives",
                    "terminal": True
                },
                "no_action": {
                    "instruction": "Use second EpiPen after 5-15 minutes if available. Start CPR if needed",
                    "terminal": True,
                    "critical": True
                }
            },
            {
                "id": "worsening",
                "question": "Are symptoms getting worse?",
                "yes_action": {
                    "instruction": "Call 911. Could get worse",
                    "terminal": True,
                    "critical": True
                },
                "no_action": {
                    "instruction": "Watch them for 2 hours. Symptoms can return",
                    "terminal": True
                }
            }
        ]
    },
    "poisoning": {
        "initial_action": "Identify poison",
        "questions": [
            {
                "id": "unconscious",
                "question": "Is person unconscious or not breathing?",
                "yes_action": {
                    "instruction": "Call 911. Start CPR if not breathing",
                    "terminal": True,
                    "critical": True
                },
                "no_action": {
                    "instruction": "Call Poison Control: 1-800-222-1222",
                    "next_question": "substance"
                }
            },
            {
                "id": "substance",
                "question": "Do you know what substance was ingested?",
                "yes_action": {
                    "instruction": "Tell them what substance. Have container ready",
                    "next_question": "vomiting"
                },
                "no_action": {
                    "instruction": "Describe symptoms to Poison Control",
                    "next_question": "vomiting"
                }
            },
            {
                "id": "vomiting",
                "question": "Did Poison Control say to induce vomiting?",
                "yes_action": {
                    "instruction": "Follow their vomiting instructions exactly",
                    "terminal": True
                },
                "no_action": {
                    "instruction": "Do not make them vomit. Follow Poison Control",
                    "terminal": True
                }
            }
        ]
    },
    "general": {
        "initial_action": "Check situation",
        "questions": [
            {
                "id": "life_threatening",
                "question": "Is this life-threatening right now?",
                "yes_action": {
                    "instruction": "Call 911. Describe emergency",
                    "terminal": True,
                    "critical": True
                },
                "no_action": {
                    "instruction": "Determine what help is needed",
                    "next_question": "injury"
                }
            },
            {
                "id": "injury",
                "question": "Is there injury or severe pain?",
                "yes_action": {
                    "instruction": "Call 911 or go to ER",
                    "terminal": True
                },
                "no_action": {
                    "instruction": "Call nurse line or schedule doctor visit",
                    "terminal": True
                }
            }
        ]
    }
}
