import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { User } from 'firebase/auth';
import { Folder, FolderOpen, Plus, Trash2 } from 'lucide-react';

interface AgentProfile {
  id: string;
  codename: string;
  specialty: string;
  backstory: string;
  uid: string;
  createdAt: any;
}

export function BioDatabase({ user }: { user: User | null }) {
  const [profiles, setProfiles] = useState<AgentProfile[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newProfile, setNewProfile] = useState({ codename: '', specialty: '', backstory: '' });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'agent_profiles'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as AgentProfile[];
      setProfiles(data);
    }, (err) => {
      console.error("Error fetching profiles:", err);
      setError("ACCESS DENIED: Insufficient clearance.");
    });

    return () => unsubscribe();
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);

    try {
      await addDoc(collection(db, 'agent_profiles'), {
        codename: newProfile.codename,
        specialty: newProfile.specialty,
        backstory: newProfile.backstory,
        uid: user.uid,
        createdAt: serverTimestamp(),
      });
      setNewProfile({ codename: '', specialty: '', backstory: '' });
      setIsCreating(false);
    } catch (err: any) {
      console.error("Error creating profile:", err);
      setError(err.message || "Failed to create profile.");
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'agent_profiles', id));
    } catch (err: any) {
      console.error("Error deleting profile:", err);
      setError(err.message || "Failed to delete profile.");
    }
  };

  if (!user) {
    return (
      <div className="h-full flex items-center justify-center border border-[#39FF14]/30">
        <span className="animate-pulse text-red-500">[ AUTHENTICATION REQUIRED TO ACCESS DATABASE ]</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex justify-between items-center border-b border-[#39FF14]/30 pb-2">
        <h2 className="text-xl font-bold tracking-widest">AGENT DATABASE</h2>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="flex items-center gap-2 px-3 py-1 border border-[#39FF14] hover:bg-[#39FF14] hover:text-black transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>NEW DOSSIER</span>
        </button>
      </div>

      {error && (
        <div className="p-2 border border-red-500 text-red-500 bg-red-500/10 animate-pulse">
          {error}
        </div>
      )}

      {isCreating && (
        <form onSubmit={handleCreate} className="border border-[#39FF14] p-4 bg-black/50 flex flex-col gap-4">
          <div>
            <label className="block text-xs opacity-70 mb-1">CODENAME</label>
            <input
              type="text"
              required
              maxLength={50}
              value={newProfile.codename}
              onChange={(e) => setNewProfile({ ...newProfile, codename: e.target.value })}
              className="w-full bg-transparent border-b border-[#39FF14]/50 outline-none text-[#39FF14] focus:border-[#39FF14]"
            />
          </div>
          <div>
            <label className="block text-xs opacity-70 mb-1">SPECIALTY</label>
            <input
              type="text"
              required
              maxLength={100}
              value={newProfile.specialty}
              onChange={(e) => setNewProfile({ ...newProfile, specialty: e.target.value })}
              className="w-full bg-transparent border-b border-[#39FF14]/50 outline-none text-[#39FF14] focus:border-[#39FF14]"
            />
          </div>
          <div>
            <label className="block text-xs opacity-70 mb-1">BACKSTORY</label>
            <textarea
              required
              maxLength={1000}
              rows={4}
              value={newProfile.backstory}
              onChange={(e) => setNewProfile({ ...newProfile, backstory: e.target.value })}
              className="w-full bg-transparent border border-[#39FF14]/50 outline-none text-[#39FF14] focus:border-[#39FF14] p-2 resize-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-1 border border-[#39FF14]/50 hover:bg-[#39FF14]/20">CANCEL</button>
            <button type="submit" className="px-4 py-1 border border-[#39FF14] hover:bg-[#39FF14] hover:text-black">SAVE DOSSIER</button>
          </div>
        </form>
      )}

      <div className="flex-1 overflow-y-auto flex flex-col gap-2">
        {profiles.map((profile) => (
          <div
            key={profile.id}
            className="border border-[#39FF14]/30 bg-black/40 hover:border-[#39FF14]/80 transition-colors cursor-pointer"
            onClick={() => setExpandedId(expandedId === profile.id ? null : profile.id)}
          >
            <div className="p-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {expandedId === profile.id ? <FolderOpen className="w-5 h-5" /> : <Folder className="w-5 h-5" />}
                <span className="font-bold tracking-wider">{profile.codename}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs opacity-50">{profile.specialty}</span>
                {profile.uid === user.uid && (
                  <button
                    onClick={(e) => handleDelete(profile.id, e)}
                    className="text-red-500 hover:text-red-400 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {expandedId === profile.id && (
              <div className="p-4 border-t border-[#39FF14]/30 bg-black/60 text-sm leading-relaxed">
                <div className="mb-2 text-xs opacity-50">FILE ID: {profile.id}</div>
                <div className="whitespace-pre-wrap">{profile.backstory}</div>
              </div>
            )}
          </div>
        ))}
        {profiles.length === 0 && !isCreating && (
          <div className="text-center opacity-50 py-8">NO DOSSIERS FOUND</div>
        )}
      </div>
    </div>
  );
}
